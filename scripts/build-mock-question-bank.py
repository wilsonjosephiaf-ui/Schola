#!/usr/bin/env python3
"""Build the immutable, normalized National 5 mock-exam bank from Schola source questions."""
import json, glob, os, re, random
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST=json.load(open(os.path.join(ROOT,'app/curriculum-manifest.json'),encoding='utf-8'))
SUBJECT_DIRS={'Mathematics':'mathematics','Biology':'biology','Chemistry':'chemistry','English':'english','Computing Science':'computing-science'}
# Topic-level paper policy: calculator-dependent topics are reserved for Maths Paper 2.
MATH_CALC_TOPICS={
 'mathematics-circle-geometry-arcs-and-sectors',
 'mathematics-pythagoras-and-3d-problems',
 'mathematics-statistics-and-data-handling',
 'mathematics-trigonometry-and-bearings',
 'mathematics-fractions-percentages-and-finance',
 'mathematics-volumes-of-solids',
 'mathematics-quadratic-functions-and-equations'
}

def qtype(q):
    if q.get('type')=='mcq': return 'multiple-choice'
    if q.get('type')=='extended-response': return 'short-answer'
    ans=str(q.get('expectedAnswer',''))
    if re.fullmatch(r'\s*[−-]?\d+(?:\.\d+)?(?:\s*(?:cm|mm|m|km|g|kg|mg|s|min|h|°|%|£|m²|cm²|m³|cm³|mol|kJ|J|V|A|Ω))?\s*',ans,re.I): return 'numeric'
    return 'short-answer'

def difficulty(q):
    marks=int(q.get('marks',1))
    return 'easy' if marks<=1 else ('medium' if marks<=2 else 'challenging')

bank=[]
for subject,folder in SUBJECT_DIRS.items():
    topic_by_id={t['id']:t for t in MANIFEST['subjects'][subject]['topics']}
    for path in sorted(glob.glob(os.path.join(ROOT,'content','national5',folder,'*.json'))):
        if path.endswith('index.json'): continue
        pack=json.load(open(path,encoding='utf-8'))
        topic=topic_by_id[pack['topicId']]
        for idx,q in enumerate(pack.get('practiceQuestions',[])):
            kind=qtype(q)
            if kind=='multiple-choice':
                ci=q.get('correctOptionIndex')
                correct=q['options'][ci] if isinstance(ci,int) and 0<=ci<len(q.get('options',[])) else q.get('expectedAnswer','')
            else:
                correct=q.get('expectedAnswer','')
            record={
              'id':q['id'], 'subject':subject, 'qualification':'Scottish National 5',
              'topic':pack['topicTitle'], 'topicId':pack['topicId'],
              'subtopic':q.get('subtopic') or pack.get('teachingSections',[{}])[idx % max(1,len(pack.get('teachingSections',[])) )].get('heading',pack['topicTitle']),
              'difficulty':difficulty(q), 'questionType':kind, 'marks':int(q['marks']),
              'question':q['question'], 'correctAnswer':correct,
              'acceptedAnswers':q.get('acceptedAnswers',[]),
              'stepByStepExplanation':q.get('explanation') or q.get('markingGuidance') or 'Use the topic method shown in the lesson and check that the response addresses the command word.',
              'hint':q.get('hint',''), 'markingGuidance':q.get('markingGuidance',''),
              'autoMarkable':kind=='multiple-choice' or (kind=='numeric' and bool(correct)) or (kind=='short-answer' and bool(q.get('acceptedAnswers'))),
              'source':'structured-topic-practice', 'sourceQuestionId':q['id'],
              'reviewStatus':'draft'
            }
            if kind=='multiple-choice':
                record['options']=q.get('options',[])
                record['correctOptionIndex']=q.get('correctOptionIndex')
            if kind=='numeric':
                unit_match=re.search(r'\s+(cm²|mm²|m²|cm³|mm³|m³|km|cm|mm|m|kg|g|mg|mol|kJ|J|V|A|Ω|s|min|h|°|%)\s*$',str(correct),re.I)
                if unit_match: record['requiredUnit']=unit_match.group(1)
                record['tolerance']=1e-6
            if subject=='Mathematics': record['calculatorAllowed']=pack['topicId'] in MATH_CALC_TOPICS
            bank.append(record)

    # Add original, topic-linked vocabulary-retrieval MCQs from each authored pack.
    # Distractors are other terms from the same subject; the keyed answer is the term.
    vocab_items=[]
    for path in sorted(glob.glob(os.path.join(ROOT,'content','national5',folder,'*.json'))):
        if path.endswith('index.json'): continue
        pack=json.load(open(path,encoding='utf-8'))
        topic=topic_by_id[pack['topicId']]
        for vi,item in enumerate(pack.get('keyVocabulary',[])):
            vocab_items.append((pack,topic,vi,item))
    rng=random.Random(20261210 + len(subject))
    all_terms=[(p['topicId'],v['term']) for p,t,i,v in vocab_items]
    for pack,topic,vi,item in vocab_items:
        distractors=[term for tid,term in all_terms if term != item['term'] and tid != pack['topicId']]
        distractors=list(dict.fromkeys(distractors))
        if len(distractors)<3: raise SystemExit('Insufficient vocabulary distractors for '+item['term'])
        choices=rng.sample(distractors,3)+[item['term']]
        rng.shuffle(choices)
        correct_index=choices.index(item['term'])
        record={
          'id':f"vocab-{pack['topicId']}-{vi+1:02d}", 'subject':subject,
          'qualification':'Scottish National 5', 'topic':pack['topicTitle'],
          'topicId':pack['topicId'], 'subtopic':item['term'], 'difficulty':'easy',
          'questionType':'multiple-choice', 'marks':1,
          'question':'Which term matches this definition? '+item['definition'],
          'options':choices, 'correctOptionIndex':correct_index,
          'correctAnswer':item['term'], 'acceptedAnswers':[],
          'stepByStepExplanation':f"The correct term is {item['term']}. {item['definition']}",
          'hint':'Look for the key idea in the definition and distinguish it from related terms.',
          'autoMarkable':True, 'source':'topic-vocabulary-recall',
          'sourceQuestionId':f"{pack['topicId']}-vocab-{vi+1:02d}", 'reviewStatus':'draft'
        }
        if subject=='Mathematics': record['calculatorAllowed']=pack['topicId'] in MATH_CALC_TOPICS
        bank.append(record)

# Add the 50 existing legacy quiz MCQs without altering their original records.
html=open(os.path.join(ROOT,'app/index.html'),encoding='utf-8').read()
match=re.search(r', QUIZ=(\[[\s\S]*?\]), TOPICS=',html)
if not match: raise SystemExit('Could not locate legacy QUIZ data in app/index.html')
legacy=json.loads(match.group(1))
for q in legacy:
    topic=MANIFEST['subjects'][q['subject']]['topics'][q['topicIndex']]
    rec={
      'id':'legacy-'+q['id'], 'subject':q['subject'], 'qualification':'Scottish National 5',
      'topic':topic['title'], 'topicId':topic['id'], 'subtopic':topic['title'],
      'difficulty':'easy', 'questionType':'multiple-choice', 'marks':1,
      'question':q['q'], 'options':q['opts'], 'correctOptionIndex':q['correct'],
      'correctAnswer':q['opts'][q['correct']], 'acceptedAnswers':[],
      'stepByStepExplanation':q['why'], 'hint':'Recall the key idea from this topic before selecting an option.',
      'autoMarkable':True, 'source':'legacy-quiz-bank', 'sourceQuestionId':q['id'], 'reviewStatus':'draft'
    }
    if q['subject']=='Mathematics': rec['calculatorAllowed']=topic['id'] in MATH_CALC_TOPICS
    bank.append(rec)

ids=[q['id'] for q in bank]
if len(ids)!=len(set(ids)): raise SystemExit('Duplicate question IDs in normalized bank')
for q in bank:
    if not q['id'] or not q['question'] or q['marks']<1 or not q['correctAnswer']:
        raise SystemExit('Incomplete normalized question: '+q['id'])
    if q['questionType']=='multiple-choice':
        if len(q.get('options',[]))<2 or q.get('correctOptionIndex') not in range(len(q['options'])):
            raise SystemExit('Invalid MCQ key: '+q['id'])

out=os.path.join(ROOT,'content','mock-exams','national5','question-bank.json')
with open(out,'w',encoding='utf-8') as f: json.dump({'schemaVersion':1,'qualification':'Scottish National 5','authorship':'Original Schola practice questions and normalized existing Schola questions; not official past-paper content.','questions':bank},f,ensure_ascii=False,indent=2)
# Browser-safe static module for the offline Electron renderer.
js=os.path.join(ROOT,'app','schola-mock-question-bank.js')
with open(js,'w',encoding='utf-8') as f:
    f.write('/* Generated from content/mock-exams/national5/question-bank.json. Do not edit by hand. */\n')
    f.write('(function(root){"use strict";const bank='+json.dumps(bank,ensure_ascii=False,separators=(',',':'))+';if(typeof module==="object"&&module.exports)module.exports=bank;if(root)root.SCHOLA_MOCK_QUESTION_BANK=bank;})(typeof globalThis!=="undefined"?globalThis:this);\n')
from collections import Counter
counts=Counter(q['subject'] for q in bank)
print('Wrote',out,'and',js,'total',len(bank),'by subject',dict(counts))
if any(counts[s]<50 for s in SUBJECT_DIRS): raise SystemExit('A subject has fewer than 50 questions')
