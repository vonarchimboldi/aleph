export const I = [[1, 0], [0, 1]];
export const J = [[0, -1], [1, 0]];
export const shear = t => [[1, t], [0, 1]];
export const rotation = t => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
export const transpose = A => [[A[0][0], A[1][0]], [A[0][1], A[1][1]]];
export const dot = (x, y) => x[0] * y[0] + x[1] * y[1];
export const length = x => Math.hypot(...x);
export const scale = (A, factor) => A.map(row => row.map(value => factor * value));
export const add = (A, B) => A.map((row, i) => row.map((value, j) => value + B[i][j]));
export const multiply = (A, B) => {
  const columns = transpose(B);
  return A.map(row => columns.map(col => dot(row, col)));
};
export const apply = (A, x) => A.map(row => dot(row, x));
export const quad = (A, x) => dot(x, apply(A, x));
export const det = A => A[0][0] * A[1][1] - A[0][1] * A[1][0];
export const inverse = A => {
  const [[a, b], [c, d]] = A;
  return scale([[d, -b], [-c, a]], 1 / det(A));
};
export const symmetric = A => scale(add(A, transpose(A)), .5);
export const skew = A => scale(add(A, scale(transpose(A), -1)), .5);
export const gram = A => multiply(transpose(A), A);
export const frame = vectors => transpose(vectors);

export function symmetricSpectrum(A) {
  const [[a, b], [, d]] = A;
  const mean = (a + d) / 2;
  const radius = Math.hypot((a - d) / 2, b);
  const theta = Math.atan2(2 * b, a - d) / 2;
  const [x, y] = [Math.cos(theta), Math.sin(theta)];
  return {values: [mean + radius, mean - radius], vectors: [[x, y], [-y, x]]};
}

export function operatorSpectrum(A) {
  const trace = A[0][0] + A[1][1];
  const discriminant = trace * trace - 4 * det(A);
  if (discriminant < -1e-12) return {real: trace / 2, imaginary: Math.sqrt(-discriminant) / 2};
  const radius = Math.sqrt(Math.max(0, discriminant)) / 2;
  return {values: [trace / 2 + radius, trace / 2 - radius]};
}

export function singularGeometry(A) {
  const {values, vectors} = symmetricSpectrum(gram(A));
  const sigma = values.map(value => Math.sqrt(Math.max(0, value)));
  const left = vectors.map((v, index) => sigma[index] > 1e-9 ?
    apply(A, v).map(coordinate => coordinate / sigma[index]) : null);
  if (!left[0]) left[0] = [1, 0];
  if (!left[1]) left[1] = [-left[0][1], left[0][0]];
  const V = frame(vectors);
  const U = frame(left);
  const D = [[sigma[0], 0], [0, sigma[1]]];
  return {sigma, right: vectors, left, U, V, D,
    H: multiply(multiply(V, D), transpose(V)), R: multiply(U, transpose(V))};
}

export function compareTransform(A, mode) {
  const P = [[1, 0], [0, 2]];
  switch (mode) {
    case 'similarity': return multiply(multiply(inverse(P), A), P);
    case 'orthogonal': return multiply(multiply(transpose(J), A), J);
    case 'independent': return multiply(transpose(rotation(Math.PI / 2)), A);
    case 'congruence': return multiply(multiply(transpose(P), A), P);
    case 'transpose': return transpose(A);
    default: throw new Error('Unknown matrix transformation');
  }
}

export function signature(values, eps = 1e-8) {
  return [values.filter(x => x > eps).length,
    values.filter(x => x < -eps).length,
    values.filter(x => Math.abs(x) <= eps).length];
}
