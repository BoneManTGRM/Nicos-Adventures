import {makeQuestion} from './questions.js';

export function soloPlayers([player,rival]){
  return [player,player===rival?(player+1)%8:rival];
}

// Local matches use the same question rotation and scoring as a room. The
// child always opens. Only the computer's accuracy changes with difficulty.
export function startSoloSport({sport,arena,level,rank,ids},random=Math.random) {
  return {
    sport,arena,level,rank,ids:soloPlayers(ids),
    side:0,active:0,turn:0,phase:'playing',winner:null,
    total:[0,0],correct:[0,0],points:[0,0],rally:0,
    question:makeQuestion(level,rank,0,random),last:null
  };
}

function cpuChoice({question,rank},random) {
  const right=question.choices.indexOf(question.answer);
  const accuracy=[.50,.68,.84][rank];
  if(random()<accuracy)return right;
  return (right+(random()<.5?1:2))%3;
}

// Each shot is a fresh snapshot for the animation and math coach. A button
// can never play a computer turn, and the computer has no student profile.
export function playSoloShot(state,choice,random=Math.random) {
  if(state.phase!=='playing')return state;
  const {active:side,question,turn,level,rank}=state;
  if(side===1){
    if(choice!==undefined)return state;
    choice=cpuChoice(state,random);
  } else if(![0,1,2].includes(choice))return state;
  const right=question.choices[choice]===question.answer;
  const points=[...state.points],total=[...state.total],correct=[...state.correct];
  total[side]++;
  if(right)correct[side]++;
  const tennis=state.sport==='tennis';
  const shared=tennis && right && state.rally===5;
  const rally=tennis && right && !shared ? state.rally+1 : 0;
  const last={...question,side,turn,choice,correct:right,shared,move:tennis?'return':'throw'};
  if(shared){
    points[0]++;
    points[1]++;
  } else if(tennis && !right)points[1-side]++;
  else if(!tennis && right)points[side]++;

  // Resolve free throws only after both shooters have had the same number
  // of attempts. At eight each, a tie is a shared win.
  const tied=points[0]===points[1];
  const done=tennis ? points.includes(3) :
    total[0]===total[1] && total[0]>=5 && (!tied || total[0]===8);
  return {
    ...state,turn:turn+1,last,total,correct,points,rally,
    phase:done?'done':'playing',active:done?null:1-side,
    winner:done && !tied ? Number(points[1]>points[0]) : null,
    question:done?null:makeQuestion(level,rank,Math.floor((turn+1)/2),random,question.prompt)
  };
}
