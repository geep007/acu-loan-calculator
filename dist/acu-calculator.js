/*! ACU Loan Calculation & Assessment Tool | https://github.com/geep007/acu-loan-calculator
 * Internal staff calculator for ACU Credit Union. Rates, fees, limits, texts and the submit flow URL come from the
 * Webflow CMS on the page (hidden Collection Lists); nothing confidential is stored in this file.
 * Load only from a tagged release, pinned with SRI. Starts on DOMContentLoaded, after the CMS lists, the sid restore
 * script and the #acu-calculator mount point exist. */
(function(){
function acuCalculatorInit(){
/* ===== Page markup (rendered into #acu-calculator) ===== */
const ACU_MARKUP=`<section class="loan-section">
<div class="config-error" id="configError" role="alert" hidden></div>
<div class="component-shell"><header class="intro">
<span class="eyebrow">ACU CREDIT UNION | INTERNAL USE</span>
<h1>Loan Calculation &amp; Assessment Tool</h1>
<p>Internal tool for calculating loan payments, required shares, financial capacity and loan eligibility.</p>
<p class="rates-updated" id="ratesUpdated"></p>
<p class="app-version" id="appVersion"></p>
</header>

<div class="calculator">
<form class="form-panel" id="loanForm">
<div class="panel-head">
<h2>Your loan details</h2>
<span class="required">All fields are required unless indicated otherwise.</span>
</div>

<div class="product-wrap">
<label for="product">What type of loan are you looking for?</label>
<select class="field" id="product"></select>
<span class="rate-pill" id="ratePill">7.80%</span>
</div>

<div class="amount-head">
<label for="amountRange">How much would you like to borrow?</label>
<span class="amount-value" id="amountDisplay">XCG 35,000.00</span>
</div>
<input type="range" id="amountRange" min="250" max="200000" step="25" value="35000">
<div class="range-limits"><span id="rangeMin"></span><span id="rangeMax"></span></div>

<div class="grid">
<div>
<label for="amount">Loan amount</label>
<input class="field" id="amount" type="number" min="0" step="0.01" value="35000">
</div>
<div>
<label for="term">Loan term</label>
<select class="field" id="term">
<option value="12">1 year (12 months)</option>
<option value="24">2 years (24 months)</option>
<option value="36">3 years (36 months)</option>
<option value="48">4 years (48 months)</option>
<option value="60" selected>5 years (60 months)</option>
<option value="72">6 years (72 months)</option>
<option value="84">7 years (84 months)</option><option value="96">8 years (96 months)</option>
</select>
</div>
<div>
<label>Interest rate</label>
<select class="field" id="interestField"></select>
</div>
<div>
<label>Payment frequency</label>
<select class="field" id="paymentFrequency"><option value="monthly">Monthly (12 payments per year)</option><option value="biweekly">Biweekly (26 payments per year)</option></select>
</div>
</div>

<div class="grid" style="margin-top:20px"><div><label>Region</label><select class="field" id="region"><option>Curaçao</option><option>Sint Maarten</option><option>Bonaire</option></select></div><div><label for="dob">Date of birth</label><input class="field" type="date" id="dob" min="1900-01-01" aria-describedby="dobNote"><small class="field-note" id="dobNote" aria-live="polite"></small></div><div><label for="loanDate">Loan date</label><input class="field" type="date" id="loanDate" aria-describedby="loanDateNote"><small class="field-note" id="loanDateNote" aria-live="polite"></small></div><div><label for="firstDate">First payment date</label><input class="field" type="date" id="firstDate" aria-describedby="firstDateNote"><small class="field-note" id="firstDateNote" aria-live="polite"></small><small class="field-hint" id="firstDateHint" hidden>Ordinarily between the 25th and 30th of the month after disbursement</small></div></div><div class="insurance">
<label>Insurance via ACU</label>
<div class="switch-row">
<label class="switch" aria-label="Include insurance"><input id="insurance" type="checkbox" checked><span class="slider"></span></label>
<span>Included by default (<span id="insuranceRateText"></span>% per month). Switch off if not applicable.</span>
</div>
</div>

<div class="error" id="error"></div>
<div class="actions">
<button class="primary" type="submit">Calculate loan &nbsp; →</button>
<button class="secondary" type="button" id="reset">Reset &nbsp; ↻</button>
</div>
</form>

<aside class="result-panel" aria-live="polite">
<div class="result-top">
<h2>Your estimate</h2>
<div class="result-label" id="paymentLabel">Estimated monthly payment</div>
<div class="monthly" id="monthly">XCG 0.00</div>
</div>
<div class="result-body">
<div class="rows">
<div class="row"><span>Requested amount</span><span id="requested">XCG 0.00</span></div>
<div class="row"><span>Interest rate</span><span id="resultRate">0.00%</span></div>
<div class="row"><span>Loan term</span><span id="resultTerm">0 months</span></div>
</div>
<div class="costs">
<div class="row"><span>Administration fee</span><span id="admin">XCG 0.00</span></div>
<div class="row"><span id="closingLabel">Closing commission</span><span id="closing">XCG 0.00</span></div>
<div class="row"><span id="taxLabel"></span><span id="tax">XCG 0.00</span></div>
<div class="row"><span>Total financed costs</span><span id="costs">XCG 0.00</span></div>
</div>
<div class="total"><span>Total loan amount</span><strong id="financed">XCG 0.00</strong></div>
<div class="summary"><div class="row"><span>Annuity (excluding insurance)</span><span id="annuity"></span></div><div class="row"><span>Insurance per payment</span><span id="premium"></span></div>
<div class="row"><strong>Total repayment</strong><span id="repayment">XCG 0.00</span></div>
<div class="row"><strong>Total interest</strong><span id="totalInterest">XCG 0.00</span></div>
<div class="row"><span id="aprLabel">APR (EU method)</span><span id="aprValue"></span></div>
</div>
<div class="disclaimer">
<span class="disclaimer-icon">i</span>
<span id="disclaimerText"></span>
</div>
</div>
</aside>
</div></div>

<div class="staff-area" id="staffArea">
<input type="hidden" id="eloanSubmissionId">
<section class="staff-card"><div class="staff-title"><h2>Refinancing</h2><p>Complete the light-green input fields from the ACU calculation sheet.</p></div><div class="staff-content">
<div class="staff-grid two"><div class="staff-field"><label for="refinance">Saldo bestaande lening voor refinance (XCG)</label><input id="refinance" type="number" min="0" step="0.01" value="0"></div></div>
<p class="staff-help">Requested loan amount, product, term and insurance estimate are taken from the original calculator above. Refinancing is included in the financed amount and fee calculation.</p>
</div></section>
<section class="staff-card"><div class="staff-title"><h2>Shares requirement</h2><p>Calculate required shares and the additional deposit using the workbook's share ratios.</p></div><div class="staff-content">
<div class="staff-grid two"><div class="staff-field"><label>Applicable shares rule</label><div id="shareRule" class="readonly"></div></div><div class="staff-field"><label for="currentShares">Saldo van aandelen (XCG)</label><input id="currentShares" type="number" min="0" step="0.01" value="0"></div></div>
<div class="staff-grid two" style="margin-top:16px"><div class="staff-field"><label for="otherBalance">Other outstanding loan balance (excluding refinanced balance)</label><input id="otherBalance" type="number" min="0" step="0.01" value="0"></div><div class="staff-field"><label>Co-finance shares shortfall?</label><select id="cofinance"><option value="no">No</option><option value="yes">Yes (review required)</option></select></div></div><p class="staff-help">Co-financing adds the calculated shares shortfall to the loan amount. Review applicable conditions before approval.</p><div class="staff-result">Co-financed shares: <strong id="coAmount"></strong></div>
<div class="staff-metrics"><div class="staff-metric"><small>Loan amount incl. costs</small><b id="shareFinanced">XCG 0.00</b></div><div class="staff-metric"><small>Total shares required</small><b id="sharesRequired">XCG 0.00</b></div><div class="staff-metric"><small>Bedrag bijstorten op aandelen</small><b id="sharesDeposit">XCG 0.00</b></div></div>
</div></section>
<section class="staff-card"><div class="staff-title"><h2>Loan Decision Calculation</h2><p>Monthly income, allowances, obligations, family composition and lending assessment.</p></div><div class="staff-content">
<h3 class="staff-sub">Income</h3><div class="staff-grid four"><div class="staff-field"><label for="grossIncome">Gross income per month</label><input id="grossIncome" type="number" min="0" step="0.01" value="0"></div><div class="staff-field"><label for="netIncome">Net income per month</label><input id="netIncome" type="number" min="0" step="0.01" value="0"></div><div class="staff-field"><label for="vacation">Vacation allowance per year</label><input id="vacation" type="number" min="0" step="0.01" value="0"></div><div class="staff-field"><label for="bonus">Bonus per year</label><input id="bonus" type="number" min="0" step="0.01" value="0"></div><div class="staff-field"><label for="rental">Rental income per month</label><input id="rental" type="number" min="0" step="0.01" value="0"></div><div class="staff-field"><label for="otherBonus">Other bonus per year</label><input id="otherBonus" type="number" min="0" step="0.01" value="0"></div><div class="staff-field"><label for="overtime">Overtime per month</label><input id="overtime" type="number" min="0" step="0.01" value="0"></div><div class="staff-field"><label for="family">Family composition</label><select id="family"></select></div></div>
<h3 class="staff-sub">Monthly financial obligations overview</h3><div id="obligationInputs"></div><div class="staff-result"><div class="row"><span>Total monthly financial obligations</span><strong id="obligationTotal">XCG 0.00</strong></div></div>
<h3 class="staff-sub">Calculated income</h3><div class="staff-metrics"><div class="staff-metric"><small>Total gross monthly income</small><b id="totalGross">XCG 0.00</b></div><div class="staff-metric"><small>Adjusted net income</small><b id="adjustedNet">XCG 0.00</b></div><div class="staff-metric"><small>Family poverty reference</small><b id="povertyReference">XCG 3,404.00</b></div></div>
<h3 class="staff-sub">Assessment results</h3><p class="staff-help">CBS margin follows the product-specific formulas in the Excel worksheet. Enter only obligations remaining after refinancing. The proposed payment is automatically included.</p><div style="overflow-x:auto"><table class="staff-table"><thead><tr><th>Product assessment</th><th>TDSR actual / limit</th><th>TDSR headroom</th><th>NTHP headroom</th><th>CBS margin (Excel)</th><th>Outcome</th></tr></thead><tbody id="assessmentRows"></tbody></table></div>
<p class="staff-help">TDSR, NTHP and family poverty references follow the visible Loan Decision Calculation worksheet. Results are computed for all four categories, as in Excel. The final lending decision remains with ACU.</p>
</div></section>
<section class="staff-card" id="amortizationCard"><div class="staff-title"><h2>Amortization Schedule</h2><p>Payment breakdown by period: Actual/365 interest on the payment dates (monthly and biweekly).</p></div><div class="staff-content"><div id="scheduleNote" class="staff-notice"></div><div class="staff-actions final-actions schedule-toggle"><button type="button" id="toggleSchedule" aria-expanded="false" aria-controls="scheduleWrap">View Amortization Schedule</button></div><div id="scheduleWrap" style="overflow:auto;max-height:420px" hidden><table class="staff-table"><thead><tr><th>#</th><th>Date</th><th>Payment</th><th>Interest</th><th>Principal</th><th>Insurance</th><th>Balance</th><th>Uncollected interest</th></tr></thead><tbody id="scheduleRows"></tbody></table></div></div></section><section class="staff-card" id="finalSummary"><div class="staff-title"><h2>Loan Assessment Summary</h2><p>Review the calculation results before submitting the assessment.</p></div><div class="staff-content"><div class="staff-notice policy-warn" id="reviewFlags" hidden></div><div class="staff-summary" id="summaryDetails"></div><div class="blocking-errors" id="blockingErrors" role="alert" hidden></div><div class="staff-actions final-actions"><button type="button" id="exportSchedule">Download Amortization Schedule</button><button type="button" id="exportPdf">Download Summary PDF</button><button type="button" id="submitAssessment" disabled aria-describedby="submitDisabledNote" style="opacity:.45;cursor:not-allowed;filter:grayscale(1)">Submit Assessment</button><button type="button" class="alt" id="clearAll">Clear</button></div><div class="submission-panel"><p id="submitDisabledNote"><strong>Submission disabled on the test version.</strong></p><p>Downloading a PDF does not submit the assessment.</p><p id="submissionStatus" role="status" aria-live="polite">Not submitted yet.</p></div></div></section>
</div>
</section>`;
{const root=document.getElementById('acu-calculator')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'acu-calculator'}));root.innerHTML=ACU_MARKUP;}
/* ===== Release (single source for version and date) ===== */
const APP_VERSION='19.4.0-test', RELEASE_DATE='2026-12-22';
document.title='ACU Loan Calculation & Assessment Tool v'+APP_VERSION;
/* ===== Actual/365 schedule (monthly and biweekly). Dates: monthly = same day each month (last day in shorter months); biweekly = every 14 days from the first payment date.
   Interest = round2(balance x rate x days/365); installment = exact level payment on the dated schedule, rounded UP to the cent; last = remaining balance + interest.
   If the interest due exceeds the installment, the shortfall is carried as uncollected interest (unc), collected first from the next installments, never added to principal. ===== */
function actual365(F,r,loanDate,firstDate,n,freq){
const ut=s=>Date.parse(s+'T00:00:00Z'),r2=x=>Math.round((x+Number.EPSILON)*100)/100,day=+firstDate.slice(8,10),y0=+firstDate.slice(0,4),m0=+firstDate.slice(5,7)-1,dates=[];
for(let i=0;i<n;i++){if(freq==='biweekly'){dates.push(new Date(ut(firstDate)+i*14*864e5).toISOString().slice(0,10));continue;}const y=y0+Math.floor((m0+i)/12),m=(m0+i)%12,last=new Date(Date.UTC(y,m+1,0)).getUTCDate();dates.push(new Date(Date.UTC(y,m,Math.min(day,last))).toISOString().slice(0,10));}
const days=dates.map((d,i)=>Math.round((ut(d)-ut(i?dates[i-1]:loanDate))/864e5));
let disc=1,sum=0;days.forEach(t=>{disc/=1+r*t/365;sum+=disc;});
const pay=Math.ceil(Math.round(F/sum*1e6)/1e4)/100;
let bal=F,unc=0;const rows=days.map((t,i)=>{const int=r2(bal*r*t/365),due=r2(unc+int),last=i===n-1,pr=last?bal:pay>=due?r2(pay-due):0,ip=last||pay>=due?due:pay,p=last?r2(bal+due):pay;unc=r2(due-ip);bal=r2(bal-pr);return {date:dates[i],days:t,pay:p,int,ip,pr,bal,unc};});
return {pay,rows};
}
/* ===== Bonaire | Additional Credit Assessment (since 19.1.0). Informational only: never used in the calculation or the assessment. ===== */
const BONAIRE_CURRENCY='XCG'; // currency label (confirmed by ACU)
const BONAIRE={maxBytes:10*1024*1024,types:{pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'},file:null,error:'',
$:id=>document.getElementById(id),
mount(){
this.$('amortizationCard').insertAdjacentHTML('beforebegin','<details class="staff-card bonaire-card" id="bonaireCard"><summary class="staff-title"><h2>Bonaire | Additional Credit Assessment</h2><p>For Bonaire assessments only.</p></summary><div class="staff-content"><div class="staff-grid two"><div class="staff-field"><label for="bonaireMaxLending">Maximum Lending Amount ('+BONAIRE_CURRENCY+')</label><input id="bonaireMaxLending" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00"></div><div class="staff-field"><label for="bonaireFile">Upload Calculation Model</label><input id="bonaireFile" type="file" accept=".pdf,.jpg,.jpeg,.png"><div class="bonaire-file" id="bonaireFileRow" hidden><span id="bonaireFileName"></span><button type="button" class="alt" id="bonaireRemove">Remove</button></div><span class="field-note" id="bonaireFileError"></span><p class="staff-help">One file: PDF, JPG or PNG, max 10 MB.</p></div></div><p class="staff-help">Not used in the calculation or the assessment.</p></div></details>');
this.$('bonaireFile').addEventListener('change',e=>this.pick(e.target.files[0]||null));
this.$('bonaireRemove').addEventListener('click',()=>{this.pick(null);this.$('bonaireCard').dispatchEvent(new Event('change',{bubbles:true}));});
},
ext(f){const m=f.name.match(/\.([^.]+)$/);return m?m[1].toLowerCase():'';},
check(f){if(!this.types[this.ext(f)])return 'must be a PDF, JPG, JPEG or PNG file.';if(f.size>this.maxBytes)return 'is larger than 10 MB ('+(f.size/1048576).toFixed(1)+' MB).';if(!f.size)return 'is empty.';return '';},
pick(f){this.file=f;this.error=f?this.check(f):'';if(!f)this.$('bonaireFile').value='';
this.$('bonaireFileRow').hidden=!f;this.$('bonaireFileName').textContent=f?f.name:'';this.$('bonaireFileError').textContent=this.error?'Upload Calculation Model '+this.error:'';this.$('bonaireFile').classList.toggle('invalid',!!this.error);},
issue(){return this.error;},
amount(){const v=this.$('bonaireMaxLending').value;return v===''||!Number.isFinite(+v)?null:Math.round(+v*100)/100;},
pdfRows(){const a=this.amount();if(a===null)return null;return [['Maximum Lending Amount',BONAIRE_CURRENCY+' '+a.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2})],[this.file&&!this.error?'Calculation model attached: '+this.file.name:'No file attached','']];},
async doc(base,stamp){const f=this.file;if(!f||this.error)return null;const ext=this.ext(f);
const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(f);});
return {documentType:'BonaireCalculationModel',fileName:base+'_BonaireCalculationModel_'+stamp+'.'+ext,contentType:this.types[ext],content:String(url).split('base64,')[1]||''};},
clear(){this.$('bonaireMaxLending').value='';this.pick(null);this.$('bonaireCard').open=false;}
};
/* ===== CMS configuration loader (called from the page footer once the hidden CMS lists exist) ===== */
function loadConfig(){
const errors=[],submitErrors=[],all=sel=>[...document.querySelectorAll(sel)],text=(e,a)=>(e.getAttribute(a)||'').trim();
const pct=v=>+(v/100).toFixed(12);
function numAttr(e,a,label,optional){let raw=text(e,a);if(optional&&raw==='')return null;if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw))raw=raw.replace(/,/g,'');const v=/^\d+(\.\d+)?$/.test(raw)?Number(raw):NaN;if(!Number.isFinite(v))errors.push(label+' is missing or not a valid number'+(raw?' ("'+raw+'")':''));return v;}
function fmtDate(raw){const m=raw.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(Date.UTC(+m[1],m[2]-1,+m[3])).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):raw;}
const products={},shareRatio={},cofinance={},seen=new Set();
const pEls=all('[data-acu-product]');if(!pEls.length)errors.push('no Calculator Products found');
pEls.map(e=>{const key=text(e,'data-key'),name=text(e,'data-name'),L='product "'+(key||name||'?')+'"';
if(!key)errors.push(L+': key is empty');else if(seen.has(key))errors.push(L+': key used twice');else if(maxTerm(key,0)===undefined)errors.push(L+': unknown key (no max-term rule in code)');seen.add(key);
if(!name)errors.push(L+': name is empty');
const rates=text(e,'data-rates').split(',').map(x=>x.trim()).map(x=>/^\d+(\.\d+)?$/.test(x)?Number(x):NaN);if(rates.some(r=>!(r>0)))errors.push(L+': rates must be percentages separated by commas, e.g. 12,13,14');
const min=numAttr(e,'data-min',L+': min-amount'),max=numAttr(e,'data-max',L+': max-amount');if(!(min>0)||!(max>=min))errors.push(L+': min-amount must be above 0 and not above max-amount');
const sr=text(e,'data-share-ratio'),banded=key==='komun'||key==='senior';
if(banded&&sr!=='code')errors.push(L+': share-ratio must be "code" (banded rule in code)');
if(!banded&&!(/^\d+(\.\d+)?$/.test(sr)&&Number(sr)>0))errors.push(L+': share-ratio must be a number above 0');
return {key,name,rates,min,max,share:banded?null:Number(sr),cofin:!!e.querySelector('[data-cofinance]'),order:numAttr(e,'data-order',L+': sort-order')};
}).sort((a,b)=>a.order-b.order).forEach(x=>{products[x.key]=[x.name,x.rates,x.min,x.max];shareRatio[x.key]=x.share;cofinance[x.key]=x.cofin;});
const fees=all('[data-acu-fee]').map((e,i)=>{const L='fee band '+(i+1);return {upTo:numAttr(e,'data-upto',L+': up-to',true),admin:numAttr(e,'data-admin',L+': admin-fee'),closing:pct(numAttr(e,'data-closing',L+': closing-commission'))};});
if(!fees.length)errors.push('no Fee Bands found');
fees.forEach((f,i)=>{const last=i===fees.length-1;if(last&&f.upTo!==null)errors.push('the last fee band must have an empty up-to (no limit)');if(!last&&f.upTo===null)errors.push('fee band '+(i+1)+': only the last band may have an empty up-to');if(i&&f.upTo!==null&&fees[i-1].upTo!==null&&!(f.upTo>fees[i-1].upTo))errors.push('fee bands must be in ascending up-to order');});
const family=all('[data-acu-family]').map((e,i)=>{const label=text(e,'data-label'),L='family composition "'+(label||i+1)+'"';if(!label)errors.push(L+': name is empty');return {label,amount:numAttr(e,'data-amount',L+': poverty-reference'),order:numAttr(e,'data-order',L+': sort-order')};}).sort((a,b)=>a.order-b.order);
if(!family.length)errors.push('no Family Composition items found');
const sEls=all('[data-acu-settings]');if(sEls.length!==1)errors.push(sEls.length?'more than one Calculator Settings item':'no Calculator Settings item found');
let settings={};const st=sEls[0];
if(st){settings={insuranceRate:pct(numAttr(st,'data-insurance-rate','insurance-rate')),taxRate:pct(numAttr(st,'data-tax-rate','turnover-tax')),tdsr:pct(numAttr(st,'data-tdsr-limit','tdsr-limit')),tdsrAliv:pct(numAttr(st,'data-tdsr-aliv-limit','tdsr-aliviansa-limit')),nthp:pct(numAttr(st,'data-nthp-limit','nthp-limit')),nthpAliv:pct(numAttr(st,'data-nthp-aliv-limit','nthp-aliviansa-limit')),komunBuffer:numAttr(st,'data-komun-buffer','komun-buffer'),flowUrl:text(st,'data-flow-url'),updated:fmtDate(text(st,'data-updated')),disclaimer:text(st,'data-disclaimer')};
if(!settings.updated)errors.push('rates-updated is empty');if(!settings.disclaimer)errors.push('disclaimer is empty');
if(!settings.flowUrl)submitErrors.push('flow-url is empty');else if(!/^https:\/\//.test(settings.flowUrl))submitErrors.push('flow-url must start with https://');}
return {products,shareRatio,cofinance,fees,family,...settings,errors,submitErrors,fatal:errors.length>0};
}
/* ===== Calculator ===== */
document.getElementById('appVersion').textContent='v'+APP_VERSION+' · '+RELEASE_DATE;BONAIRE.mount();
/* ===== Rules kept in code (ACU policy logic, not editable in the CMS) =====
   Rates, fees, limits, family references, flow URL and texts come from the Webflow CMS (loadConfig in the page head code). */
const CODE_RULES={
defaultProduct:'newcar',
komunShareRule:basis=>basis<=35000?16:basis<=55000?12:basis<=85000?10:0, // Fiansa Komun: 1/N by shares basis; 0 = additional collateral
seniorShareRule:1, // Fiansa 81 Plus: required shares are then set to the financed amount
cofinanceRate:(k,annual)=>k==='komun'?.15:k==='flex'?.18:annual+.01, // annual rate when shares are co-financed
insuranceSurcharge:.000091, // per month, age 68+ and principal above XCG 65,000
tdsrExceptionMax:.4, // TDSR ceiling for FlexUp / Fiansa Komun exceptions
cbsAliviansaFactor:.55,cbsKomunFactor:.65, // Excel CBS-margin column factors; not tied to the NTHP settings
aprIncludesInsurance:region=>region==='Bonaire' // APR (EU method): Bonaire includes the insurance premiums, Curaçao and Sint Maarten exclude them
};
const aprLabel=inc=>'APR (EU method, '+(inc?'incl.':'excl.')+' insurance)';
// Max term in months per product key, by amount and region
function maxTerm(k,a){const b=val('region')==='Bonaire';const personal=b?(a<=5000?24:a<=15000?36:a<=30000?48:a<=65000?60:72):(a<=5000?36:a<=10000?48:a<=25000?60:a<=45000?84:a<=65000?96:108);return ({komun:personal,flex:a<=15000?48:a<=30000?60:a<=45000?72:84,newcar:84,used:Math.min(personal,b?60:96),fiancuito:Math.min(personal,b?60:96),student:24,study:12,green:120,aliv:120,senior:120,special:120})[k];}
/* ===== End of code rules ===== */
const $=id=>document.getElementById(id);
const money=n=>'XCG '+n.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
const num=id=>Number($(id).value)||0, val=id=>$(id).value;
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function pctText(v){return String(+(v*100).toFixed(6));}
const CFG=loadConfig();
if(CFG.errors.length||CFG.submitErrors.length){$('configError').textContent='Configuration error: '+[...CFG.errors,...CFG.submitErrors].join('; ');$('configError').hidden=false;$('submitAssessment').disabled=true;}
if(CFG.fatal){document.querySelectorAll('.loan-section button').forEach(b=>b.disabled=true);throw new Error('ACU calculator not started. '+$('configError').textContent);}
const FLOW_URL=CFG.flowUrl, products=CFG.products, DEFAULT_PRODUCT=products[CODE_RULES.defaultProduct]?CODE_RULES.defaultProduct:Object.keys(products)[0];
$('ratesUpdated').textContent='Rates last updated: '+CFG.updated;$('disclaimerText').textContent=CFG.disclaimer;
$('insuranceRateText').textContent=pctText(CFG.insuranceRate);$('taxLabel').textContent='Turnover tax ('+pctText(CFG.taxRate)+'%)';
$('family').innerHTML=CFG.family.map(f=>`<option value="${f.amount}">${esc(f.label)}</option>`).join('');
$('product').innerHTML=Object.entries(products).map(([k,p])=>`<option value="${esc(k)}">${esc(p[0])}</option>`).join('');
$('product').value=DEFAULT_PRODUCT;
function rates(){ $('interestField').innerHTML=products[val('product')][1].map(r=>`<option value="${r/100}">${r}%</option>`).join(''); }
rates();
function terms(){const k=val('product'),p=products[k],a=num('amount')+num('refinance'),m=maxTerm(k,a),old=num('term')||60; $('term').innerHTML=Array.from({length:m},(_,i)=>`<option value="${i+1}">${i+1} months</option>`).join('');$('term').value=Math.min(old,m);$('amountRange').min=p[2];$('amountRange').max=p[3];$('rangeMin').textContent=money(p[2]);$('rangeMax').textContent=money(p[3]);const v=+$('amount').value;if(v>0)$('amountRange').value=v;}
function feeBand(a){return CFG.fees.find(b=>b.upTo===null||a<=b.upTo);}
function adminFee(a){return feeBand(a).admin;}
function closingRate(a){return feeBand(a).closing;}
function loanNumbers(a,annual,months){const k=val('product'),ref=Math.max(0,num('refinance')),other=Math.max(0,num('otherBalance')),total=a+ref,all=total+other,existing=Math.max(0,num('currentShares')),flags=[];const basis=['komun','flex','newcar','student','study'].includes(k)?all:k==='senior'?total:a;const rule=k==='komun'?CODE_RULES.komunShareRule(basis):k==='senior'?CODE_RULES.seniorShareRule:CFG.shareRatio[k];let required=rule?basis/rule:0,deposit=Math.max(0,required-existing),co=val('cofinance')==='yes'?deposit:0;if(val('cofinance')==='yes'&&!co)flags.push('No shares shortfall to co-finance under the current calculation.');if(co){annual=CODE_RULES.cofinanceRate(k,annual);flags.push('Co-financing review required: the amount is based on the initial shares shortfall before fees. Confirm the final required shares, financed amount and product eligibility before approval.');if(!CFG.cofinance[k])flags.push('Confirm whether shares co-financing is permitted for this loan product before approval.');}const principal=total+co,af=adminFee(principal),cr=closingRate(principal),cc=principal*cr,tax=CFG.taxRate*(af+cc),costs=af+cc+tax,financed=principal+costs;if(k==='senior'){required=financed;deposit=Math.max(0,required-existing);if(deposit>0)flags.push('81 Plus: financed amount exceeds shares collateral.');}if(co&&financed>85000)flags.push('Co-financing exceeds XCG 85,000. Confirm the applicable lending limit before approval.');if(principal>100000)flags.push('Fees for amounts above XCG 100,000 are not confirmed. Verify the applicable fees before proceeding.');if(!rule)flags.push('Additional collateral required; no fixed shares ratio.');if(k==='green')flags.push('Sostenibel shares basis and maximum amount require confirmation.');if(k==='aliv'&&deposit>0)flags.push('Aliviansa shares shortfall: verify the required shares deposits and that the required shares will be attained by the end of the loan term.');if(['special','senior','study','student'].includes(k))flags.push('Product-specific duration or campaign conditions require review.');if(val('region')==='Bonaire')flags.push('Bonaire exact 65,001 boundary requires confirmation.');const freq=val('paymentFrequency'),bi=freq==='biweekly',ppy=bi?26:12,periods=Math.max(1,Math.round(months*ppy/12)),dob=val('dob'),ld=val('loanDate'),fd=val('firstDate'),a365=ld&&fd&&fd>ld?actual365(financed,annual,ld,fd,periods,freq):null;let base=a365?a365.pay:NaN;let age=0;if(dob&&ld){const d=new Date(dob),l=new Date(ld);age=l.getUTCFullYear()-d.getUTCFullYear()-(l.toISOString().slice(5,10)<d.toISOString().slice(5,10)?1:0);}else if($('insurance').checked)flags.push('Enter birth date and loan date to validate insurance.');const monthlyPremium=$('insurance').checked&&age<81?financed*(CFG.insuranceRate+(age>=68&&principal>65000?CODE_RULES.insuranceSurcharge:0)):0;
// Insurance stops at age 81: no premium on installments dated on/after the 81st birthday. Monthly: the monthly premium on each insured installment.
// Biweekly: total = round2(monthly premium x insured months of the term, counted on the monthly dates from the first payment date), spread evenly over the insured biweekly installments; the last insured one absorbs the rounding.
const cut=dob?(()=>{const d=new Date(dob+'T00:00:00Z');d.setUTCFullYear(d.getUTCFullYear()+81);return d.toISOString().slice(0,10);})():'9999-12-31',r2=x=>Math.round((x+Number.EPSILON)*100)/100;
let insurance=bi?0:monthlyPremium,insRows=[],insTotal=0;
if(a365){const due=a365.rows.map(x=>x.date<cut);if(bi){const coverMonths=actual365(1,0,ld,fd,months).rows.filter(x=>x.date<cut).length,k=due.filter(Boolean).length;insTotal=k?r2(monthlyPremium*coverMonths):0;insurance=k?r2(insTotal/k):0;insRows=due.map((d,i)=>!d?0:i===k-1?r2(insTotal-insurance*(k-1)):insurance);}else{insRows=due.map(d=>d?monthlyPremium:0);insTotal=insRows.reduce((s,x)=>s+x,0);}}if($('insurance').checked&&age>=68&&principal>65000)flags.push('Insurance surcharge basis pending confirmation.');if($('insurance').checked&&age+months/12>=81&&age<81)flags.push('Insurance coverage ends at age 81. Verify the final insured payment date.');if(a<products[k][2]||total>products[k][3]||months>maxTerm(k,total))flags.push('Loan amount or term outside configured product limits.');if(!ld||!val('firstDate')||val('firstDate')<=ld)flags.push('Enter valid loan and first payment dates.');// APR (EU method, EU CCD): i such that the amount paid out (requested amount + refinanced balance) = sum of the installments (which repay the financed fees) x (1+i)^-(days since the loan date/365), on the actual payment dates. Insurance included by region (CODE_RULES.aprIncludesInsurance).
const aprIns=CODE_RULES.aprIncludesInsurance(val('region'));let lo=0,hi=10,apr=NaN;if(a365){const t0=Date.parse(ld);for(let i=0;i<100;i++){const r=(lo+hi)/2,pv=a365.rows.reduce((s,x,j)=>s+(x.pay+(aprIns?insRows[j]:0))/Math.pow(1+r,(Date.parse(x.date)-t0)/864e5/365),0);if(pv>total)lo=r;else hi=r;}apr=(lo+hi)/2;}return {af,cr,cc,tax,costs,financed,base,insurance,insRows,insTotal,periods,bi,ppy,annual,rule,required,deposit,co,flags,apr,aprIns,a365};}
function schedule(n){let rows=[],sumIns=0,sumPay=0,sumInt=0,unc=0;n.a365.rows.forEach((x,i)=>{const ins=n.insRows[i];sumIns+=ins;sumInt+=x.int;sumPay+=x.pay+ins;unc=Math.max(unc,x.unc);rows.push(`<tr><td>${i+1}</td><td>${x.date}</td><td>${money(x.pay+ins)}</td><td>${money(x.int)}</td><td>${money(x.pr)}</td><td>${money(ins)}</td><td>${money(x.bal)}</td><td>${money(x.unc)}</td></tr>`);}); $('scheduleRows').innerHTML=rows.join('');$('scheduleNote').textContent='Estimated insurance total: '+money(sumIns)+(unc?'. Uncollected interest: an installment does not cover the interest due; the shortfall (up to '+money(unc)+') is collected first from the next installments and is not added to the principal.':'');SCHED={ins:sumIns,total:sumPay,int:sumInt};return sumIns;}
let SCHED={ins:0,total:0,int:0}; // totals of the last schedule built (insurance stops at age 81)
function localToday(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function dateChecks(){const dob=val('dob'),ld=val('loanDate'),first=val('firstDate'),insured=$('insurance').checked;const notes={dob:$('dob').validity.badInput?'Enter a complete date of birth.':insured&&!dob?'Enter the member’s date of birth.':dob&&dob.slice(0,4)<'1900'?'Year of birth must be 1900 or later.':dob&&dob>localToday()?'Date of birth cannot be in the future.':dob&&ld&&dob>ld?'Birth date must precede the loan date.':'',loanDate:!ld?'Enter the loan date.':'',firstDate:!first?'Enter the first payment date.':ld&&first<=ld?'First payment date must be after the loan date.':''};for(const [id,msg] of Object.entries(notes)){$(id+'Note').textContent=msg;$(id).setAttribute('aria-invalid',String(!!msg));}return !!ld&&!!first&&first>ld;}
function needMsg(){const ld=val('loanDate'),fd=val('firstDate');return !ld&&!fd?'Enter the loan date and first payment date to calculate':!ld?'Enter the loan date to calculate':!fd?'Enter the first payment date to calculate':'Enter a first payment date after the loan date to calculate';}
$('loanDate').value=localToday();$('dob').max=localToday();
function calc(){
const validDates=dateChecks();
const a=+$('amount').value, annual=+$('interestField').value, months=+$('term').value;
if(!Number.isFinite(a)||a<=0){$('error').classList.remove('range-warn');$('error').style.display='block';$('error').textContent='Enter a loan amount greater than zero.';return}
const pr=products[val('product')];const out=a<pr[2]||a>pr[3];$('error').classList.toggle('range-warn',out);$('error').style.display=out?'block':'none';$('error').innerHTML=out?'<strong>Outside product limits: requires manual verification</strong><br>Loan amount '+money(a)+' is outside the '+pr[0]+' range of '+money(pr[2])+' to '+money(pr[3])+'. The amount is kept as entered.':'';
const n=loanNumbers(a,annual,months);const {af,cr,cc,tax,costs,financed,base,insurance,periods,bi}=n;if(validDates)schedule(n);else{$('scheduleRows').innerHTML='';$('scheduleNote').textContent=needMsg()+'.';SCHED={ins:0,total:0,int:0};}
const monthly=base+insurance, repayment=n.a365?SCHED.total:base*periods+SCHED.ins, interest=n.a365?SCHED.int:base*periods-financed, show=x=>validDates?money(x):'—';
$("annuity").textContent=show(base); $("premium").textContent=show(insurance); $('aprLabel').textContent=aprLabel(n.aprIns); $('aprValue').textContent=validDates?(n.apr*100).toFixed(2)+'%':'—'; $('firstDateHint').hidden=!bi; $("paymentLabel").textContent=!validDates?needMsg():bi?"Estimated payment ("+n.ppy+"/year)":"Estimated monthly payment";
$('ratePill').textContent=$('resultRate').textContent=(n.annual*100).toFixed(2)+'%';
$('amountDisplay').textContent=money(a); $('requested').textContent=money(a);
$('resultTerm').textContent=(months/12)+' '+(months===12?'year':'years')+' ('+months+' months)';
$('admin').textContent=money(af); $('closingLabel').textContent='Closing commission ('+(cr*100).toFixed(2)+'%)';
$('closing').textContent=money(cc); $('tax').textContent=money(tax); $('costs').textContent=money(costs);
$('financed').textContent=money(financed); $('monthly').textContent=show(monthly);
$('repayment').textContent=show(repayment); $('totalInterest').textContent=show(interest);
}
$('amountRange').addEventListener('input',e=>{$('amount').value=e.target.value;calc()});
$('amount').addEventListener('input',e=>{const v=+e.target.value;if(v)$('amountRange').value=v;calc()});
$('product').addEventListener('change',()=>{rates();terms();calc()});$('term').addEventListener('change',calc);$('insurance').addEventListener('change',calc);$('paymentFrequency').addEventListener('change',calc);$('refinance').addEventListener('input',calc);
$('loanForm').addEventListener('submit',e=>{e.preventDefault();calc()});
$('reset').addEventListener('click',()=>{$('product').value=DEFAULT_PRODUCT;rates();terms();$('amount').value=35000;$('amountRange').value=35000;$('term').value=60;$('insurance').checked=true;$('dob').value='';$('loanDate').value=localToday();$('firstDate').value='';calc()});
terms();calc();
/* ===== Staff assessment ===== */
(function(){
'use strict';
if(CFG.fatal)return;
const el=id=>document.getElementById(id), number=id=>Number(el(id).value)||0, fmt=n=>'XCG '+(Number.isFinite(n)?n:0).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
const obligations=Array(10).fill('Other obligation');obligations[0]='';obligations[1]='';
const newCalcId=()=>'ACU-'+(typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2,10));
const DRAFT_ID='Draft (not submitted)';
let submitted=null; // {calcId,key} of the last accepted submission
const stateKey=()=>last?JSON.stringify([last.sid,last.payloadFields]):'';
const currentCalcId=()=>submitted&&submitted.key===stateKey()?submitted.calcId:DRAFT_ID;
el('obligationInputs').innerHTML=obligations.map((name,i)=>'<div class="staff-obligations"><input aria-label="Obligation name '+(i+1)+'" class="ob-name" value="'+name+'"><input aria-label="Monthly obligation amount '+(i+1)+'" id="obValue'+(i+1)+'" class="ob-value" type="number" min="0" step="0.01" value="0"></div>').join('');
const WARN_LABEL='Loan Policy Warnings (requires manual verification)';
function row(label,value){return '<p><span>'+label+'</span><span>'+String(value)+'</span></p>'}
function escapeHTML(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function status(x){return '<span class="staff-status '+(x==='Approved'?'ok':x==='Declined'?'bad':'warn')+'">'+x+'</span>'}
function recalc(){
const requested=number('amount'), loanRate=number('interestField'), months=number('term');
const n=loanNumbers(requested,loanRate,months);const {af:admin,cc:closing,tax,financed,base:monthly,insurance,periods,bi}=n;
const {rule,required,deposit}=n,existing=number('currentShares');el('shareRule').textContent=rule?'1/'+rule:'Manual review';el('coAmount').textContent=fmt(n.co);
el('shareFinanced').textContent=fmt(financed);el('sharesRequired').textContent=fmt(required);el('sharesDeposit').textContent=fmt(deposit);
const extras=(number('vacation')+number('bonus')+number('otherBonus'))/12+number('rental')+number('overtime');
const gross=number('grossIncome')+extras, annual=gross*12, ratio=annual<=39000?.8:annual<=52000?.74:annual<=78000?.59:annual<=110000?.54:.45;
const adjusted=number('netIncome')+extras*ratio;
const values=[...document.querySelectorAll('.ob-value')], obs=values.reduce((a,x)=>a+(Number(x.value)||0),0)+(monthly+insurance)*n.ppy/12;
const poverty=number('family'), cbs=Math.max(0,adjusted-poverty);
el('obligationTotal').textContent=fmt(obs);el('totalGross').textContent=fmt(gross);el('adjustedNet').textContent=fmt(adjusted);el('povertyReference').textContent=fmt(poverty);
if(!n.a365){const m=escapeHTML(needMsg())+'.';el('obligationTotal').textContent='—';el('assessmentRows').innerHTML='<tr><td colspan="6"><strong>'+m+'</strong></td></tr>';el('summaryDetails').innerHTML='<p><strong>'+m+'</strong></p>';el('reviewFlags').hidden=true;last=null;validate();return;}
const dsr=gross>0?obs/gross:0;
const flexT=CFG.tdsr*gross-obs, flexN=CFG.nthp*adjusted-obs, flexC=cbs-obs;
const alivT=CFG.tdsrAliv*gross-obs, alivN=CFG.nthpAliv*adjusted-obs;
const komunT=CFG.tdsr*gross-obs, komunN=adjusted-CFG.komunBuffer-obs;
const flex=flexT>=0&&flexN>=0&&flexC>=0?'Approved':flexT<0&&dsr<=CODE_RULES.tdsrExceptionMax&&flexN>=0&&flexC>=0?'Exception':'Declined';
const aliv=alivT>=0&&alivN>=0?'Approved':alivT>0&&alivN<=0?'Exception':'Declined';
const komun=dsr>CODE_RULES.tdsrExceptionMax?'Declined':dsr>CFG.tdsr?(komunN>=0?'Exception':'Attention'):(komunN>=0?'Approved':'Attention');
// Fiancuito uses the same displayed headroom checks as Fiansa Komun here; confirm final product policy with ACU.
if(n.co&&dsr>CFG.tdsr)n.flags.push('Co-financing TDSR exceeds '+pctText(CFG.tdsr)+'%.');const outcomes=[['Flexup',flexT,flexN,flexC,flex],['Aliviansa',alivT,alivN,cbs-CODE_RULES.cbsAliviansaFactor*adjusted,aliv],['Fiansa Komun',komunT,komunN,cbs-CODE_RULES.cbsKomunFactor*adjusted,komun],['Fiancuito',komunT,komunN,cbs-(adjusted-CFG.komunBuffer),komun]];
if(gross<=0||number('netIncome')<=0)outcomes.forEach(x=>x[4]='Awaiting financial information');const lp=products[val('product')],la=Number(el('amount').value),lm=Number(el('term').value),lmt=maxTerm(val('product'),(la||0)+Math.max(0,number('refinance'))),limitFlags=[];if(la>0&&(la<lp[2]||la>lp[3]))limitFlags.push('Outside product limits: requires manual verification. Loan amount '+fmt(la)+' is outside '+fmt(lp[2])+' to '+fmt(lp[3])+' for '+lp[0]+'.');if(lm>lmt)limitFlags.push('Outside product limits: requires manual verification. Loan term '+lm+' months exceeds the '+lmt+'-month maximum for '+lp[0]+' at this amount.');if(!limitFlags.length&&n.flags.includes('Loan amount or term outside configured product limits.'))limitFlags.push('Outside product limits: requires manual verification. Loan amount plus refinancing balance is outside the limits for '+lp[0]+'.');const visibleFlags=[...limitFlags,...n.flags.filter(f=>!['Loan amount or term outside configured product limits.','Enter birth date and loan date to validate insurance.','Enter valid loan and first payment dates.','Sostenibel shares basis and maximum amount require confirmation.','Bonaire exact 65,001 boundary requires confirmation.','Insurance surcharge basis pending confirmation.'].includes(f))];el('reviewFlags').innerHTML=visibleFlags.length?'<strong>Loan Policy Warnings: requires manual verification</strong><ul style="margin:8px 0 0;padding-left:20px">'+visibleFlags.map(f=>'<li style="margin:5px 0">'+escapeHTML(f)+'</li>').join('')+'</ul>':'';el('reviewFlags').hidden=!visibleFlags.length;el('assessmentRows').innerHTML=outcomes.map(x=>'<tr><td><strong>'+x[0]+'</strong></td><td>'+(gross?(dsr*100).toFixed(2)+'%':'N/A')+' / '+pctText(x[0]==='Aliviansa'?CFG.tdsrAliv:CFG.tdsr)+'%'+'</td><td>'+fmt(x[1])+'</td><td>'+fmt(x[2])+'</td><td>'+fmt(x[3])+'</td><td>'+status(x[4])+'</td></tr>').join('');
const product=el('product').selectedOptions[0].textContent, fam=el('family').selectedOptions[0].textContent;
const sid=el('eloanSubmissionId').value.trim();
const obl=[...document.querySelectorAll('.staff-obligations')].map(c=>({name:c.querySelector('.ob-name').value.trim(),amount:Number(c.querySelector('.ob-value').value)||0}));
const oblRows=obl.map((o,i)=>o.amount?[(o.name||'Other obligation')+' ('+(i+1)+')',fmt(o.amount)]:null).filter(Boolean);
const blocks=()=>[['Assessment identification',[['eLoan Submission ID',sid||'Not entered'],['Calculation ID',currentCalcId()],['Calculator version','v'+APP_VERSION+' ('+RELEASE_DATE+')'],['Interest method','Actual/365 (dated schedule)'],...(visibleFlags.length?[[WARN_LABEL,visibleFlags.join('\n')]]:[]),['Assessment generated',new Date().toLocaleString('nl-NL')]]],
['Loan details',[['Product',product],['Requested loan',fmt(requested)],['Refinancing balance',fmt(number('refinance'))],['Term',months+' months'],['Rate',(n.annual*100).toFixed(2).replace('.',',')+'%'],['Financed amount',fmt(financed)],['Insurance via ACU',el('insurance').checked?'Yes':'No'],['Insurance per payment',fmt(insurance)],['Payment frequency',bi?'Biweekly (26 payments/year)':'Monthly'],['Annuity per payment (excluding insurance)',fmt(monthly)],['Payment including insurance',fmt(monthly+insurance)],['Administration fee',fmt(admin)],['Closing commission',fmt(closing)],['Turnover tax',fmt(tax)],['Total financed fees',fmt(admin+closing+tax)],[aprLabel(n.aprIns),(n.apr*100).toFixed(2)+'%'],['Total estimated repayments including insurance',fmt(SCHED.total)]]],
['Shares',[['Shares rule',el('shareRule').textContent],['Required shares',fmt(required)],['Existing shares',fmt(existing)],['Additional deposit',fmt(deposit)],['Co-financed shares',fmt(n.co)]]],
['Financial assessment',[['Gross monthly income',fmt(gross)],['Adjusted net income',fmt(adjusted)],['Monthly obligations',fmt(obs)],['Family composition',fam],['Poverty reference',fmt(poverty)],['CBS margin before obligations',fmt(cbs)],['CBS margin after obligations',fmt(cbs-obs)],['Current obligations / gross income',gross?(dsr*100).toFixed(2).replace('.',',')+'%':'N/A']]],
['Monthly obligations detail',oblRows.length?oblRows:[['Recorded obligations','None']]],
['Financial Capacity Overview',outcomes.map(x=>[x[0]+' | TDSR / NTHP / CBS',fmt(x[1])+' / '+fmt(x[2])+' / '+fmt(x[3])])]];
const comparison='<div class="staff-loan-comparison"><h3>If the member applies for one of these loans</h3><p class="staff-comparison-note">Assessment result by loan category, based on the financial information entered above.</p><table class="staff-table"><thead><tr><th>Loan category</th><th>Assessment result</th></tr></thead><tbody>'+outcomes.map(x=>'<tr><td>'+escapeHTML(x[0])+'</td><td>'+status(x[4])+'</td></tr>').join('')+'</tbody></table></div>';
const renderSummary=()=>{const bq=BONAIRE.pdfRows();el('summaryDetails').innerHTML=[...blocks(),...(bq?[['Bonaire assessment',bq]]:[])].map(b=>'<div><h3>'+escapeHTML(b[0])+'</h3>'+b[1].map(r=>row(escapeHTML(r[0]),escapeHTML(r[1]).replace(/\n/g,'<br>'))).join('')+'</div>').join('')+comparison;};
// Submission payload values: numbers rounded to 2 decimals, percentages as e.g. 7.8
const r2=v=>Number.isFinite(v)?Math.round(v*100)/100:null;
const [fx,al,ko,fi]=outcomes;
const payloadFields={calcProduct:product,calcAmount:r2(requested),calcRefinance:r2(number('refinance')),calcTerm:months,calcRate:r2(n.annual*100),calcFinanced:r2(financed),calcInsurance:el('insurance').checked?'Yes':'No',calcInsurancePayment:r2(insurance),calcFrequency:bi?'Biweekly':'Monthly',calcAnnuity:r2(monthly),calcPayment:r2(monthly+insurance),calcAdminFee:r2(admin),calcClosingFee:r2(closing),calcTax:r2(tax),calcTotalFees:r2(admin+closing+tax),calcApr:r2(n.apr*100),calcTotalRepayments:r2(SCHED.total),
calcSharesRule:el('shareRule').textContent,calcRequiredShares:r2(required),calcExistingShares:r2(existing),calcSharesDeposit:r2(deposit),calcCoFinancedShares:r2(n.co),
calcGrossIncome:r2(gross),calcNetIncome:r2(adjusted),calcObligations:r2(obs),calcFamily:fam,calcPoverty:r2(poverty),calcCbsBefore:r2(cbs),calcCbsAfter:r2(cbs-obs),calcTdsr:gross?r2(dsr*100):null,
calcObligationDetail:obl.map((o,i)=>o.amount?(o.name||'Other obligation')+' ('+(i+1)+'): '+r2(o.amount).toFixed(2):null).filter(Boolean).join('\n'),
calcFlexTdsr:r2(fx[1]),calcFlexNthp:r2(fx[2]),calcFlexCbs:r2(fx[3]),calcAlivTdsr:r2(al[1]),calcAlivNthp:r2(al[2]),calcAlivCbs:r2(al[3]),calcKomunTdsr:r2(ko[1]),calcKomunNthp:r2(ko[2]),calcKomunCbs:r2(ko[3]),calcFiancuitoTdsr:r2(fi[1]),calcFiancuitoNthp:r2(fi[2]),calcFiancuitoCbs:r2(fi[3]),
calcFlexResult:fx[4],calcAlivResult:al[4],calcKomunResult:ko[4],calcFiancuitoResult:fi[4],calcWarnings:visibleFlags.join('\n'),calcBonaireMaxLending:BONAIRE.amount()};
last={sid,product,requested,financed,months,blocks,outcomes,payloadFields};
renderSummary();validate();
}
let last=null;
function clearAll(){
document.querySelectorAll('#staffArea input').forEach(x=>{if(x.id==='eloanSubmissionId')return;if(x.type==='number')x.value='0';else if(x.type==='date')x.value='';else if(!x.classList.contains('ob-name'))x.value='';});
document.querySelectorAll('#staffArea select').forEach(x=>x.selectedIndex=0);
document.querySelectorAll('.ob-name').forEach((x,i)=>x.value=obligations[i]);
attempted=false;BONAIRE.clear();el('reset').click();recalc();window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('#staffArea input[type=number], #amount').forEach(input=>input.addEventListener('focus',()=>{if(input.value==='0'||input.value==='0.00')input.select()}));
el('staffArea').addEventListener('input',()=>{terms();calc();recalc()});el('staffArea').addEventListener('change',()=>{terms();calc();recalc()});
['amount','amountRange','product','term','insurance','paymentFrequency','interestField','region','dob','loanDate','firstDate'].forEach(id=>el(id).addEventListener('change',()=>{terms();calc();recalc()}));['amount','amountRange'].forEach(id=>el(id).addEventListener('input',()=>{terms();calc();recalc()}));
el('loanForm').addEventListener('submit',()=>setTimeout(recalc,0));el('reset').addEventListener('click',()=>setTimeout(recalc,0));
const say=msg=>{const s=el('submissionStatus');s.className='';s.textContent=msg;};
function showResult(kind,lines,url){const s=el('submissionStatus');s.className='submit-'+kind;s.textContent=lines.filter(Boolean).join(' ');if(typeof url==='string'&&/^https?:\/\//i.test(url)){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent='Open amortization schedule in SharePoint';s.append(' ',a);}}
const NAVY=[37,22,127], MARGIN=14;
function refresh(){terms();calc();recalc();}
function newDoc(){
if(!window.jspdf||!window.jspdf.jsPDF)throw new Error('PDF library failed to load. Check the internet connection and reload the page.');
const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
if(typeof doc.autoTable!=='function')throw new Error('PDF table plugin failed to load. Reload the page.');
return doc;
}
function pdfHeader(doc,title,lines){
doc.setFillColor(...NAVY);doc.rect(0,0,210,20,'F');
doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');doc.setFontSize(14);doc.text(title,MARGIN,13);
doc.setTextColor(23,29,77);doc.setFontSize(9);let y=28;
lines.forEach(([k,v])=>{doc.setFont('helvetica','bold');doc.text(k+':',MARGIN,y);doc.setFont('helvetica','normal');doc.text(String(v),MARGIN+42,y);y+=5;});
return y+2;
}
function pdfFooter(doc,calcId){
const total=doc.getNumberOfPages();
for(let i=1;i<=total;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(101,112,153);doc.text('ACU Credit Union | Internal use | Calculator v'+APP_VERSION+' ('+RELEASE_DATE+') | '+calcId,MARGIN,290);doc.text('Page '+i+' of '+total,196,290,{align:'right'});}
}
const fileName=(sid,kind)=>sid.replace(/[^\w.-]+/g,'_')+'_'+kind+'.pdf';
const pdfBase64=doc=>doc.output('datauristring').split('base64,')[1];
function schedulePdf(calcId){
const doc=newDoc(), s=last;
const rows=[...el('scheduleRows').rows].map(tr=>[...tr.cells].map(td=>td.textContent));
const y=pdfHeader(doc,'Amortization Schedule',[['eLoan Submission ID',s.sid],['Calculation ID',calcId],['Product',s.product],['Loan amount',fmt(s.requested)],['Financed amount',fmt(s.financed)],['Term',s.months+' months'],['Rates last updated',CFG.updated],['Date',new Date().toLocaleDateString('nl-NL')]]);
doc.autoTable({startY:y,head:[['#','Date','Payment','Interest','Principal','Insurance','Balance','Uncollected interest']],body:rows,margin:{left:MARGIN,right:MARGIN,bottom:16},styles:{fontSize:8,cellPadding:1.4},headStyles:{fillColor:NAVY},columnStyles:{2:{halign:'right'},3:{halign:'right'},4:{halign:'right'},5:{halign:'right'},6:{halign:'right'},7:{halign:'right'}}});
doc.setFontSize(9);doc.setTextColor(23,29,77);doc.text(el('scheduleNote').textContent,MARGIN,doc.lastAutoTable.finalY+7);
pdfFooter(doc,calcId);return doc;
}
function summaryPdf(calcId){
const doc=newDoc(), s=last;
let y=pdfHeader(doc,'Loan Assessment Summary',[['eLoan Submission ID',s.sid],['Calculation ID',calcId],['Generated',new Date().toLocaleString('nl-NL')],['Rates last updated',CFG.updated]]);
const base={margin:{left:MARGIN,right:MARGIN,bottom:16},styles:{fontSize:8.5,cellPadding:1.5},headStyles:{fillColor:NAVY,textColor:255},rowPageBreak:'avoid'};
s.blocks().map(([t,rows])=>[t,rows.map(r=>r[0]==='Calculation ID'?[r[0],calcId]:r)]).forEach(([title,rows])=>{
doc.autoTable({...base,startY:y,head:[[title,'']],body:rows,columnStyles:{0:{cellWidth:100},1:{halign:'right',fontStyle:'bold'}},
didParseCell:d=>{if(d.section==='body'&&d.column.index===1&&d.row.raw[0]===WARN_LABEL){d.cell.styles.halign='left';d.cell.styles.fontStyle='normal';}}});
y=doc.lastAutoTable.finalY+5;
});
const bq=BONAIRE.pdfRows();if(bq){doc.autoTable({...base,startY:y,head:[['Bonaire assessment','']],body:bq,columnStyles:{0:{cellWidth:100},1:{halign:'right',fontStyle:'bold'}}});y=doc.lastAutoTable.finalY+5;}
const colours={Approved:[20,99,59],Declined:[154,48,42]};
doc.autoTable({...base,startY:y,head:[['If the member applies for one of these loans','Assessment result']],body:s.outcomes.map(x=>[x[0],x[4]]),columnStyles:{1:{fontStyle:'bold'}},
didParseCell:d=>{if(d.section==='body'&&d.column.index===1)d.cell.styles.textColor=colours[d.cell.raw]||[135,86,0];}});
y=doc.lastAutoTable.finalY+7;if(y>270){doc.addPage();y=20;}
doc.setFont('helvetica','normal');doc.setFontSize(7.5);doc.setTextColor(101,112,153);
doc.text(doc.splitTextToSize(CFG.disclaimer+' TDSR, NTHP and family poverty references follow the Loan Decision Calculation worksheet. The final lending decision remains with ACU.',182),MARGIN,y);
pdfFooter(doc,calcId);return doc;
}
/* ===== Blocking validation (stops Submit and PDF downloads) ===== */
let attempted=false;
function fieldName(x){const id=x.id,l=id&&document.querySelector('label[for="'+id+'"]');return (x.getAttribute('aria-label')||(l&&l.textContent)||id).trim();}
function blockingIssues(){
const out=[],add=(elm,field,msg)=>out.push({el:elm,field,msg});
if(!el('eloanSubmissionId').value.trim())add(null,'eLoan Submission ID','missing. Open the calculator from its eLoan link (?sid=…).');
document.querySelectorAll('.loan-section input[type=number]').forEach(x=>{if(x.validity.badInput)add(x,fieldName(x),'is not a valid number.');else if(x.value!==''&&Number(x.value)<0)add(x,fieldName(x),'cannot be negative.');});
const a=Number(el('amount').value),months=Number(el('term').value);
if(el('amount').value===''||!(a>0)){if(!out.some(i=>i.el===el('amount')))add(el('amount'),'Loan amount','enter an amount.');}
if(!(months>=1))add(el('term'),'Loan term','select a term.');
const dob=el('dob').value,ld=el('loanDate').value,first=el('firstDate').value;
if(el('dob').validity.badInput)add(el('dob'),'Date of birth','enter a complete date.');
else if(!dob){if(el('insurance').checked)add(el('dob'),'Date of birth','required when insurance is included.');}
else if(dob.slice(0,4)<'1900')add(el('dob'),'Date of birth','year must be 1900 or later.');
else if(dob>localToday())add(el('dob'),'Date of birth','cannot be in the future.');
else if(ld&&dob>ld)add(el('dob'),'Date of birth','must be before the loan date.');
if(!ld)add(el('loanDate'),'Loan date','missing.');
if(!first)add(el('firstDate'),'First payment date','missing.');else if(ld&&first<=ld)add(el('firstDate'),'First payment date','must be after the loan date.');
const bf=BONAIRE.issue();if(bf)add(el('bonaireFile'),'Upload Calculation Model',bf);
const pos=x=>x.el?x.el:null;
return out.sort((x,y)=>!pos(x)?-1:!pos(y)?1:pos(x).compareDocumentPosition(pos(y))&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
}
function validate(){
const issues=blockingIssues(),box=el('blockingErrors');
document.querySelectorAll('.loan-section .invalid').forEach(x=>{x.classList.remove('invalid');if(!x.closest('#loanForm .grid')||!['dob','loanDate','firstDate'].includes(x.id))x.removeAttribute('aria-invalid');});
if(attempted)issues.forEach(i=>{if(i.el){i.el.classList.add('invalid');i.el.setAttribute('aria-invalid','true');}});
box.hidden=!(attempted&&issues.length);
box.innerHTML=box.hidden?'':'<strong>Fix these before submitting or downloading:</strong><ul>'+issues.map((i,n)=>'<li><a href="#" data-issue="'+n+'">'+escapeHTML(i.field)+'</a>: '+escapeHTML(i.msg)+'</li>').join('')+'</ul>';
box._issues=issues;
return issues;
}
function focusIssue(i){const t=i.el||el('blockingErrors'),dt=t.closest('details');if(dt)dt.open=true;t.scrollIntoView({behavior:'smooth',block:'center'});if(i.el)try{i.el.focus({preventScroll:true});}catch(e){}}
el('blockingErrors').addEventListener('click',e=>{const a=e.target.closest('a[data-issue]');if(!a)return;e.preventDefault();focusIssue(el('blockingErrors')._issues[+a.dataset.issue]);});
function guard(){attempted=true;const issues=validate();if(!issues.length)return true;focusIssue(issues[0]);return false;}
el('toggleSchedule').addEventListener('click',()=>{const wrap=el('scheduleWrap'),btn=el('toggleSchedule'),open=wrap.hidden;wrap.hidden=!open;btn.setAttribute('aria-expanded',String(open));btn.textContent=open?'Hide Amortization Schedule':'View Amortization Schedule';});
el('exportSchedule').addEventListener('click',()=>{
refresh();if(!guard())return;
try{schedulePdf(currentCalcId()).save(fileName(last.sid,'schedule'));}catch(e){say('Could not create the schedule PDF: '+e.message);}
});
el('exportPdf').addEventListener('click',()=>{
refresh();if(!guard())return;
try{summaryPdf(currentCalcId()).save(fileName(last.sid,'summary'));}catch(e){say('Could not create the summary PDF: '+e.message);}
});

let submitting=false;const SUBMIT_DISABLED=true;
el('submitAssessment').addEventListener('click',async()=>{
if(SUBMIT_DISABLED||submitting)return;
if(submitted&&!confirm('This assessment was already submitted. Submit again as a new version?'))return;
refresh();
if(!guard())return;
const sid=last.sid,calculationId=newCalcId(),key=stateKey();
if(!FLOW_URL){say('Not submitted: FLOW_URL is not configured.');return;}
const btn=el('submitAssessment');submitting=true;btn.disabled=true;say('Submitting assessment, this can take up to a minute...');
const unconfirmed='Could not confirm the submission. Please check before submitting again.';
const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),120000);
try{
const now=new Date(),p2=x=>String(x).padStart(2,'0'),stamp=now.getFullYear()+p2(now.getMonth()+1)+p2(now.getDate())+'-'+p2(now.getHours())+p2(now.getMinutes()),base=sid.replace(/[^\w.-]+/g,'_');
const payload={submissionId:sid,calcId:calculationId,calcVersion:APP_VERSION,calcGenerated:now.toISOString(),...last.payloadFields,
documents:[{documentType:'AmortizationSchedule',fileName:base+'_AmortizationSchedule_'+stamp+'.pdf',contentType:'application/pdf',content:pdfBase64(schedulePdf(calculationId))},
{documentType:'LoanSummary',fileName:base+'_LoanSummary_'+stamp+'.pdf',contentType:'application/pdf',content:pdfBase64(summaryPdf(calculationId))}]};
const bd=await BONAIRE.doc(base,stamp);if(bd)payload.documents.push(bd);
const res=await fetch(FLOW_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(payload),signal:ctrl.signal});
let data=null;try{data=JSON.parse(await res.text());}catch(e){if(e.name==='AbortError')throw e;}
const status=data&&typeof data==='object'?data.status:undefined;
console.log('ACU submit: HTTP '+res.status+', data.status='+status);
if(status==='ok'||status==='partial'){submitted={calcId:calculationId,key};recalc();}
if(status==='ok')showResult('ok',['Assessment submitted.','Calculation ID: '+calculationId+'.'],data.calcScheduleUrl);
else if(status==='partial')showResult('warn',[data.message,'ACU has been notified automatically.','Calculation ID: '+calculationId+'.'],data.calcScheduleUrl);
else if(status==='error')showResult('error',[res.status===403?'Submission not found. Check the Submission ID in the link.':(data.message||'Submission failed.')]);
else showResult('error',[unconfirmed]);
}catch(e){console.log('ACU submit failed:',e&&e.name==='AbortError'?'timeout after 120 s':e);showResult('error',[unconfirmed]);}
finally{clearTimeout(timer);submitting=false;btn.disabled=false;}
});
el('clearAll').addEventListener('click',()=>{if(!confirm('Clear the entered loan and assessment information?'))return;clearAll();});
el('eloanSubmissionId').value=new URLSearchParams(location.search).get('sid')||'';recalc();
})();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',acuCalculatorInit);else acuCalculatorInit();
})();
