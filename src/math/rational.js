/**
 * Exact fractions on BigInt, so 1/3 stays 1/3 and 0.1 + 0.2 is 0.3.
 */
const gcd = (a, b) => {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b) [a, b] = [b, a % b];
    return a;
};

export class Q {
    constructor(n, d = 1n) {
        n = BigInt(n);
        d = BigInt(d);
        if (d === 0n) throw new RangeError('Division by zero');
        if (d < 0n) { n = -n; d = -d; }
        const g = gcd(n, d) || 1n;
        this.n = n / g;
        this.d = d / g;
    }

    /** Reads "12", "0.75" or ".5" exactly. */
    static parse(text) {
        const [whole, frac = ''] = text.split('.');
        return new Q(BigInt((whole || '0') + frac), 10n ** BigInt(frac.length));
    }

    add(o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { return this.add(o.neg()); }
    mul(o) { return new Q(this.n * o.n, this.d * o.d); }
    div(o) { return new Q(this.n * o.d, this.d * o.n); }
    neg() { return new Q(-this.n, this.d); }
    abs() { return this.n < 0n ? this.neg() : this; }
    pow(k) {
        if (k < 0) return new Q(this.d, this.n).pow(-k);
        return new Q(this.n ** BigInt(k), this.d ** BigInt(k));
    }

    eq(o) { return this.n === o.n && this.d === o.d; }
    get isZero() { return this.n === 0n; }
    get isOne() { return this.n === 1n && this.d === 1n; }
    get isInt() { return this.d === 1n; }
    get sign() { return this.n === 0n ? 0 : this.n > 0n ? 1 : -1; }
    toNumber() { return Number(this.n) / Number(this.d); }

    /** Exact k-th root, or null when there isn't one. */
    root(k) {
        if (this.n < 0n) {
            if (k % 2 === 0) return null;
            const r = this.neg().root(k);
            return r && r.neg();
        }
        const n = intRoot(this.n, k);
        const d = intRoot(this.d, k);
        return n === null || d === null ? null : new Q(n, d);
    }

    /** "2.5" when the decimal ends within 6 places, otherwise null. */
    toDecimal() {
        for (let places = 0; places <= 6; places++) {
            const scaled = this.n * 10n ** BigInt(places);
            if (scaled % this.d !== 0n) continue;
            const v = scaled / this.d;
            const digits = (v < 0n ? -v : v).toString().padStart(places + 1, '0');
            const body = places ? `${digits.slice(0, -places)}.${digits.slice(-places)}` : digits;
            return (v < 0n ? '-' : '') + body;
        }
        return null;
    }
}

function intRoot(v, k) {
    const guess = BigInt(Math.round(Number(v) ** (1 / k)));
    for (const c of [guess - 1n, guess, guess + 1n]) {
        if (c >= 0n && c ** BigInt(k) === v) return c;
    }
    return null;
}

export const ZERO = new Q(0n);
export const ONE = new Q(1n);
export const bigGcd = gcd;
