// Run with: node tests/calculations.test.cjs
const fs = require("node:fs");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];
new Function(script); // Check syntax of the entire browser script.
const core = script.split("const $=s=>")[0];
const api = new Function(core + "return {INDICES,evaluate,parseData,categorical,countAgreement,displayValue,calculationDetail,inputSummary};")();
const runTests = function(api){
 const {INDICES,evaluate,parseData,categorical,countAgreement,displayValue,calculationDetail,inputSummary}=api;
 let n=0;function check(condition,msg){if(!condition)throw Error(msg);n++}
 const fixtures=[
 {data:{rbc:5.5,mcv:65,rdwcv:14,mch:20,hb:11},values:[11.818181818181818,5.5,26.5,10,845,1.1,2.495],statuses:["t","t","t","t","t","i","t"]},
 {data:{rbc:3.5,mcv:70,rdwcv:16,mch:20,hb:7},values:[20,3.5,45.5,35,980,28.1,-1.945],statuses:["i","i","i","i","t","i","i"]},
 {data:{rbc:5,mcv:65,rdwcv:14,mch:20,hb:10},values:[13,5,30,15,845,6.6,1.55],statuses:["u","u","i","u","t","i","t"]},
 {data:{rbc:4.86,mcv:66.9,rdwcv:16.4,mch:20.8,hb:10.1},values:[13.765432098765432,4.86,31.74,18.3,930.92688,8.14,0.4934],statuses:["i","i","i","i","t","i","t"]}
 ];
 for(const {data,values,statuses} of fixtures){
  const rows=evaluate(data).rows;
  check(rows.length===7,"seven rows");
  rows.forEach((r,i)=>{check(Math.abs(r.value-values[i])<1e-8,"numeric "+r.id+": "+r.value+" expected "+values[i]);check(r.status===statuses[i],"classification "+r.id+": "+r.status)});
  const counts=countAgreement(rows);check(counts.t+counts.i+counts.u===7,"agreement total");
 }
 for(const x of INDICES){
  check(categorical(x.threshold,x.threshold,x.direction)==="u","cutoff "+x.id);
  check(categorical(x.threshold-0.001,x.threshold,x.direction)===(x.direction==="below"?"t":"i"),"below cutoff "+x.id);
  check(categorical(x.threshold+0.001,x.threshold,x.direction)===(x.direction==="above"?"t":"i"),"above cutoff "+x.id);
  for(const offset of [-0.00001,0.00001]){
   const raw=x.threshold+offset, formatted=displayValue(raw,x);
   check(Number.isFinite(Number(formatted))&&categorical(Number(formatted),x.threshold,x.direction)===categorical(raw,x.threshold,x.direction),"near-cutoff display "+x.id+" "+formatted);
  }
 }
 const d=fixtures[0].data;
 check(displayValue(evaluate(d).rows[0].value,INDICES[0])==="11.82","Mentzer display");
 check(displayValue(evaluate(d).rows[6].value,INDICES[6])==="2.50","decimal half rounding");
 check(displayValue(evaluate(fixtures[1].data).rows[6].value,INDICES[6])==="-1.95","negative half rounding");
 check(calculationDetail(INDICES[0],d)==="65 ÷ 5.5 = 11.8181818182","Mentzer substitution");
 check(calculationDetail(INDICES[4],d)==="65² × 20 ÷ 100 = 845","Shine substitution");
 check(inputSummary(d).includes("RBC 5.5 ×10¹²/L")&&inputSummary(d).includes("Hb 11 g/dL"),"input recap units");
 for(const mcv of [80,86,101])check(evaluate({...d,mcv}).rows.every(r=>r.status==="na"&&Number.isFinite(r.value)),"MCV applicability");
 for(const rdwcv of [17.1,18])check(evaluate({...d,rdwcv}).rows[6].status==="na","RDW applicability");
 check(evaluate({...d,rdwcv:17.09}).rows[6].status!=="na","RDW below cutoff");
 check(parseData({...d,rbc:"5,5"}).data.rbc===5.5,"decimal comma");
 for(const rbc of ["",0,-1,"NaN","Infinity","5.5abc","5,5.0","1e1",5500000])check(parseData({...d,rbc}).invalid.includes("rbc"),"invalid RBC "+rbc);
 for(const key of Object.keys(d))check(parseData({...d,[key]:""}).invalid.includes(key),"missing "+key);
 return n;
};
console.log(runTests(api) + " calculation and validation checks passed.");
