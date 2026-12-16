import { expect, it } from "vitest";
import { challenge, choose, coaching, independent } from "./coaching";

const seed={level:1,index:0,seed:2823};
it("uses a strategy before a worked answer, then locks the score on the right answer",()=>{
  const c=challenge(seed);
  const {answer,choices,hint,explanation}=c.question;
  const wrong=choices.filter(n=>n!==answer);
  expect(choose(c,-1)).toBe("ignored");
  expect(choose(c,wrong[0])).toBe("missed");
  expect(choose(c,wrong[0])).toBe("ignored");
  expect(coaching(c,false).feedback).toBe(hint.en);
  expect(coaching(c,true).feedback).toBe(hint.es);
  expect(choose(c,wrong[1])).toBe("missed");
  expect(coaching(c,true).feedback).toBe(explanation.es);
  expect(choose(c,answer)).toBe("guided");
  expect(choose(c,answer)).toBe("ignored");
});
it("separates assisted practice from independent first tries",()=>{
  const c=challenge(seed);
  const other=challenge(seed);
  c.hint=true;
  expect(coaching(c,false).feedback).toBe(c.question.hint.en);
  expect(choose(c,c.question.answer)).toBe("guided");
  expect(independent(c)).toBe(false);
  expect(choose(other,other.question.answer)).toBe("first");
});

it("illustrates a first hint in each language and hides the diagram after solving",()=>{
  for(const level of [1,2,3,4,5,6,7,8,9,11,19]){
    const c=challenge({...seed,level});
    expect(coaching(c,false).body).not.toContain('class="model ');
    c.hint=true;
    expect(coaching(c,false).body).toContain('class="model ');
    expect(coaching(c,true).body).toContain('class="model ');
    const {model,answer}=c.question;
    if (model?.kind==="line") expect(model.values[model.hole]).toBe(answer);
    if (model?.kind==="dots") expect(model.take*model.size).toBe(answer);
    choose(c,answer);
    expect(coaching(c,true).body).not.toContain('class="model ');
  }
});
