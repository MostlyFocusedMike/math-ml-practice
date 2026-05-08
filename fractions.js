const squares = Array(10000).fill(1).map((_, idx) => {
  return (idx + 1) ** 2
})
console.log('squares:', squares[squares.length - 1]);

const isPrimeMemo = {};
export const isPrimeNum = (number = 1) => {
  const num = Math.abs(number);
  if (num in isPrimeMemo) return isPrimeMemo[num];

  for (let i = 2, s = Math.sqrt(num); i <= s; i++) {
    if (num % i === 0) {
      isPrimeMemo[num] = false;
      return false;
    }
  }

  const res = num > 1
  isPrimeMemo[num] = res;
  return res;
}

const allFactorsMemo = {};
export const getAllFactors = (number = 1) => {
  const num = Math.abs(number);
  if (num === 0) return [];
  if (allFactorsMemo[num]) return allFactorsMemo[num];
  const res = [];

  for (let i = 1; i < (num / 2) + 1; i++) {
    if (num % i === 0) res.push(i);
  }
  if (num !== 1) res.push(num);

  allFactorsMemo[num] = res;
  return res;
}

const primeFactorsMemo = {};
/**
 *
 * @param {number} number
 * @returns [base, power][]
 */
export const getPrimeFactors = (number) => {
  const num = Math.abs(number);
  if (primeFactorsMemo[num]) return primeFactorsMemo[num];

  const primes = getAllFactors(num)
    .filter(isPrimeNum)
    .filter(n => n != 1 && n != num);

  let testNum = num;

  const powers = new Map(primes.map(x => [x, 0]))

  // TODO: see if there's a math way to set an intelligent limit
  let endlessLoopInsurance = 0;

  while (primes.length && endlessLoopInsurance < 100) {
    if (testNum % primes[0] === 0) {
      testNum /= primes[0]
      powers.set(primes[0], Number(powers.get(primes[0])) + 1);
    } else {
      primes.shift();
    }
    endlessLoopInsurance++;
  }
  const res = Array.from(powers);
  if (!res.length) res.push([num, 1]);
  primeFactorsMemo[num] = res;

  return res;
}


const makeTag = (tagName, parentOrSelector, id, className, text) => {
  const tag = document.createElement(tagName);
  if (id) tag.id = id;
  if (className) tag.classList.add(className);
  if (text) tag.append(text);
  const parentElement = (typeof parentOrSelector === 'object')
    ? parentOrSelector
    : document.querySelector(parentOrSelector);
  parentElement.append(tag);
  return tag;
}

const calculateDiscriminant = ({ a, b, c }) => {
  return b ** 2 - (4 * a * c)
}

const render2SimpleRoots = (numerator1, numerator2, denominator) => {
  return `<mi>x</mi>
    <mo>=</mo>
    ${numerator1 % denominator === 0
      ? `<mn>${numerator1 / denominator}</mn>`
      : `<mfrac><mn>${numerator1}</mn><mn>${denominator}</mn></mfrac>`
    }
    <mtext style="padding: 0 1rem 0 0.5rem">,</mtext>
    ${numerator2 % denominator === 0
      ? `<mn>${numerator2 / denominator}</mn>`
      : `<mfrac><mn>${numerator2}</mn><mn>${denominator}</mn></mfrac>`
    }
    `;

}

const quadraticForm = document.querySelector('#quadratic-form')
quadraticForm.addEventListener('submit', (e) => {
  e.preventDefault()
  console.log('hof:',);
});

const quadraticMathEl = document.querySelector('#raw-quadratic')
const finalXRoots = document.querySelector('#final-quadratic')
const discriminantEl = document.querySelector('#discriminant');
discriminantEl.innerText = calculateDiscriminant({ a: 1, b: 1, c: 0 })

quadraticForm.addEventListener('change', (e) => {
  const formData = Object.fromEntries(new FormData(quadraticForm));
  console.log('formData:', formData);
  Object.entries(formData).forEach(([k, v]) => formData[k] = Number(v));
  renderRoots(finalXRoots, formData);
  renderQuadratic(quadraticMathEl, formData);
  discriminantEl.innerText = calculateDiscriminant(formData)
})

const renderQuadratic = (quadraticMathEl, { a, b, c } = { a: 1, b: 1, c: 0 }) => {
  quadraticMathEl.innerHTML = `
    <mi>x</mi>
    <mo>=</mo>
    <mfrac>
      <mrow>
        <mrow>
          <mo>-</mo>
          <mi>${b}</mi>
        </mrow>
        <mo>±</mo>
        <msqrt>
          <msup>
            <mi>${b}</mi>
            <mn>2</mn>
          </msup>
          <mo>-</mo>
          <mn>4</mn>
          <mi>(${a})</mi>
          <mi>(${c})</mi>
        </msqrt>
      </mrow>
      <mrow>
        <mn>2</mn>
        <mi>(${a})</mi>
      </mrow>
    </mfrac>
  `;
};

const renderRoots = (quadraticMathEl, coefficients = {}) => {
  const { a = 1, b = 1, c = 1 } = coefficients;
  let discriminant = calculateDiscriminant(coefficients);
  const isSolutionComplex = discriminant < 0
  if (isSolutionComplex) discriminant *= -1;

  if (discriminant === 1) {
    const add1 = (-1 * b + 1)
    const min1 = (-1 * b - 1)
    const ax2 = 2 * a;
    quadraticMathEl.innerHTML = render2SimpleRoots(add1, min1, ax2);
    return;
  }

  if (discriminant === 0) {
    quadraticMathEl.innerHTML = `<mi>x</mi>
    <mo>=</mo>
      ${(b % (2 * a)) === 0
        ? `<mn>${-1 * b / (2 * a)}</mn>`
        : `<mfrac><mn>${-1 * b}</mn><mn>${2 * a}</mn></mfrac>`
      }
    `;
    return;
  }

  const primeFactors = getPrimeFactors(discriminant);
  let finalCoefficient = 1;
  let finalSqrt = 1;
  console.log(':', primeFactors);
  primeFactors.forEach(([base, rawPower], idx) => {
    if (rawPower % 2 === 0) {
      finalCoefficient *= (rawPower / 2) * base;
      return;
    }
    finalCoefficient *= (((rawPower - 1) / 2) * base) || 1;
    finalSqrt *= base;
  })

  // 2 5 2
  if (!isSolutionComplex && finalSqrt === 1) {
    console.log('a hey:',);
    const plus = -1 * b + finalCoefficient
    const minus = -1 * b - finalCoefficient
    const ax2 = 2 * a;
    quadraticMathEl.innerHTML = render2SimpleRoots(plus, minus, ax2);
    return;
  }

  if (isSolutionComplex) {
    console.log('a hey:',);
    const plus = -1 * b + finalCoefficient
    const minus = -1 * b - finalCoefficient
    const ax2 = 2 * a;
    quadraticMathEl.innerHTML = `
      <mi>x</mi>
      <mo>=</mo>
      <mfrac>
        <mi>${-1 * b}</mi>
        <mi>${2 * a}</mi>
      </mfrac>
      <mo>±</mo>
      <mfrac>
        <mrow>
          ${finalCoefficient > 1 ? `<mi>${finalCoefficient}</mi>` : null}
          <mi>i</mi>
          ${finalSqrt > 1 ? `<msqrt><mn>${finalSqrt}</mn></msqrt>` : null}
        </mrow>
        <mrow>
          <mn>${2 * a}</mn>
        </mrow>
      </mfrac>
    `;
    return;
  }

  quadraticMathEl.innerHTML = `
    <mi>x</mi>
    <mo>=</mo>
    <mfrac>
      <mrow>
        <mrow>
          <mo>-</mo>
          <mi>${b}</mi>
        </mrow>
        <mo>±</mo>
        ${finalCoefficient > 1 ? `<mi>${finalCoefficient}</mi>` : null}
        ${isSolutionComplex ? '<mi>i</mi>' : null}
        ${finalSqrt > 1 ? `<msqrt><mn>${finalSqrt}</mn></msqrt>` : null}
      </mrow>
      <mrow>
        <mn>${2 * a}</mn>
      </mrow>
    </mfrac>
  `;
};

renderQuadratic(quadraticMathEl);
renderRoots(finalXRoots, { a: 1, b: 1, c: 0 });
