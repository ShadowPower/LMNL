export class Rational {
  readonly numerator: bigint
  readonly denominator: bigint

  constructor(numerator: bigint, denominator = 1n) {
    if (denominator === 0n) throw new Error('Rational denominator cannot be zero')
    const sign = denominator < 0n ? -1n : 1n
    const divisor = gcd(numerator, denominator)
    this.numerator = numerator / divisor * sign
    this.denominator = denominator / divisor * sign
  }

  static from(value: string | number): Rational {
    const text = String(value)
    if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)) throw new Error(`Invalid decimal: ${text}`)
    const negative = text.startsWith('-')
    const unsigned = negative ? text.slice(1) : text
    const [whole = '0', fraction = ''] = unsigned.split('.')
    const denominator = 10n ** BigInt(fraction.length)
    const numerator = BigInt(whole || '0') * denominator + BigInt(fraction || '0')
    return new Rational(negative ? -numerator : numerator, denominator)
  }

  add(other: Rational) { return new Rational(this.numerator * other.denominator + other.numerator * this.denominator, this.denominator * other.denominator) }
  subtract(other: Rational) { return new Rational(this.numerator * other.denominator - other.numerator * this.denominator, this.denominator * other.denominator) }
  multiply(other: Rational) { return new Rational(this.numerator * other.numerator, this.denominator * other.denominator) }
  divide(other: Rational) { return new Rational(this.numerator * other.denominator, this.denominator * other.numerator) }
  compare(other: Rational) { const difference = this.numerator * other.denominator - other.numerator * this.denominator; return difference < 0n ? -1 : difference > 0n ? 1 : 0 }
  toNumber() { return Number(this.numerator) / Number(this.denominator) }
}

function gcd(left: bigint, right: bigint): bigint {
  let a = left < 0n ? -left : left
  let b = right < 0n ? -right : right
  while (b !== 0n) [a, b] = [b, a % b]
  return a || 1n
}
