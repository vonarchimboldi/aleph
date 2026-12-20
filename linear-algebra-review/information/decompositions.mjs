import {mc, ms, nat} from './question.mjs';

export const decompositions = [
  k => [
    nat('Shadow on a line',`Project (${k+2},1) orthogonally onto span(1,1). What is the sum of the coordinates of the projection?`,k+3,'Projection keeps the sum and makes the two coordinates equal. Each is (k+3)/2.'),
    mc('What does it remove?',`For unit u and P=I−uuᵀ, what is ker(P)?`,['span(u)','u⊥','All vectors','The zero space'],'A','P subtracts the component along u. It kills that line and fixes its perpendicular complement.'),
    ms('Projection identities','P is an orthogonal projector onto S⊂ℝ³ with 0<dim(S)<3. Which hold?', ['P²=P.','(I−P)²=I−P.','P(I−P)=0.','I−P has the same image as P.'],'ABC','Expand the products using P²=P. I−P has image S⊥, so D is false.'),
    nat('Oblique projector',`P=[1,${k};0,0]. Find the first coordinate P(0,2).`,2*k,'An oblique projection may map a vertical vector to a nonzero horizontal one.'),
    mc('Nearest point','Which equation characterizes the nearest z in a subspace S to a point x?',['x−z∈S','x−z⊥S','xᵀz=0','z=0 for all x'],'B','The squared distance splits into ‖x−z‖² plus the cost of moving z inside S. The perpendicular residual makes the cross term zero.'),
    nat('Restricted extremum',`Maximize (${k}x₁+3x₂+4x₃)² subject to x₁=0 and ‖x‖=1.`,25,'Project the coefficient onto the allowed plane to get (0,3,4). The maximum is its squared norm.'),
    ms('Nested images','Let P project orthogonally onto a line S, and Q onto a plane T containing S. Which hold?', ['PQ=P.','QP=P.','Q−P is an orthogonal projector.','P+Q is an orthogonal projector.'],'ABC','On S, T∩S⊥ and T⊥, the pairs of actions are (1,1), (0,1), (0,0). P+Q acts by 2 on S, so D fails.'),
    nat('Residual energy',`For x=(${k},2,−1), find ‖x−Px‖² when P projects onto the first coordinate axis.`,5,'The residual is (0,2,−1), with squared length 4+1.'),
    mc('Compare projectors',`Which condition guarantees that a real square idempotent P is the orthogonal projector onto its image?`,['Rank one','All entries nonnegative','P=Pᵀ','det(P)=0'],'C','A symmetric idempotent has perpendicular image and kernel. Oblique rank-one projections can meet the other three conditions.'),
    nat('Centering','For P=I₇−11ᵀ/7, what is rank(P)?',6,'The all-ones direction is killed and the six-dimensional mean-zero space is fixed.')
  ],
  k => [
    nat('One-step gain versus iteration',`A=[0,${k};0,0]. What is the largest possible Euclidean length of Ax over unit x?`,k,'A transfers the second coordinate and multiplies it by k. Input e₂ reaches the bound.'),
    mc('Second application',`A=[0,${k};0,0]. What is A²?`,['A','I','The zero matrix',`${k}A`],'C','After one application the vector has zero second coordinate. Applying A again kills it.'),
    nat('Repeated root and eigenspace',`For A=[${k},1;0,${k}], find dim ker(A−${k}I).`,1,'Subtract the repeated eigenvalue. The remaining matrix forces the second coordinate to zero.'),
    ms('Polynomial of an idempotent','If P²=P, which statements always hold?', ['Every eigenvalue is 0 or 1.','P³=P.','P is invertible.','I−P is idempotent.'],'ABD','On an eigenvector, λ²=λ. Multiplying P²=P yields P³=P and expanding (I−P)² gives I−P. A nontrivial projection disproves C.'),
    nat('Rank-one eigenvalue',`u=(1,0) and v=(${k},2). Find the nonzero eigenvalue of uvᵀ.`,k,'Apply A to u. Its scaling factor is vᵀu=k.'),
    mc('Characteristic polynomial',`A=[${k},2;0,0]. With p(t)=det(tI−A), which formula is right?`,[`t²−${k}t`,`t²+${k}t`,`t²−2t+${k}`,`t²−${k}`],'A','The diagonal entries of the triangular matrix are k and 0, so p(t)=t(t−k).'),
    nat('Powers by Cayley–Hamilton',`A is 2×2 with tr(A)=${k}, det(A)=1. Write A²=cA−I. Find c.`,k,'Cayley–Hamilton is A²−tr(A)A+det(A)I=0.'),
    ms('Diagonalizability','Which claims are true over ℝ?', ['Two distinct real eigenvalues of a 2×2 matrix give an eigenbasis.','Every repeated real eigenvalue prevents diagonalization.','A nonzero 2×2 nilpotent matrix with A²=0 is not diagonalizable.','A scalar multiple of I is diagonalizable.'],'ACD','Distinct eigenvectors are independent. If a nilpotent had an eigenbasis with all eigenvalues zero, it would itself be zero. Scalar matrices disprove B.'),
    nat('Controlled decay',`Aθ=e₁(cos θ,sin θ)ᵀ with cos θ=1/${k}. Aθ³=cAθ. What is 1/c?`,k*k,'Each additional composition multiplies by cos θ. Thus c=(1/k)².'),
    mc('Invert with a polynomial','A is 2×2 with trace 5 and determinant 2. Which is A⁻¹?',['(5I−A)/2','(A−5I)/2','5I−2A','(A+5I)/2'],'A','Multiply A²−5A+2I=0 by A⁻¹ and solve for A⁻¹.')
  ],
  k => [
    nat('Cross term',`The form q(x,y)=x²+${2*k}xy+3y² has symmetric matrix M. Find M₁₂.`,k,'The xy term adds M₁₂ and M₂₁, so each is half the cross-term coefficient.'),
    mc('Identify indefiniteness',`For q(x,y)=${k}x²−y², which description is correct?`,['Positive definite','Negative semidefinite','Indefinite','Identically zero'],'C','Along the x-axis it is positive and along the y-axis it is negative.'),
    ms('Read a positive semidefinite form','A=diag(4,0,1). Which statements hold?', ['A is positive semidefinite.','A is positive definite.','A has a nonzero vector with xᵀAx=0.','The maximum on the unit sphere is 4.'],'ACD','The eigenvalues are 4,0,1. The zero direction e₂ disproves B and supports C. The maximum is the largest eigenvalue.'),
    nat('Energy of a diagonal spring',`For unit (x,y), find the minimum of ${k}x²+${k+3}y².`,k,'Use x²+y²=1. The energy is a weighted average of the coefficients and reaches k at e₁.'),
    nat('Rotate the axes',`Find the largest eigenvalue of [${k+2},1;1,${k+2}].`,k+3,'The sum direction gets eigenvalue k+2+1; the difference direction gets one less than the diagonal.'),
    mc('A matrix with zero diagonal','Which statement is true of symmetric [0,2;2,0]?',['It is positive semidefinite','It is negative semidefinite','It is indefinite','Its quadratic form is zero everywhere'],'C','(1,1) and (1,−1) give opposite signs for 4xy.'),
    nat('Optimization in a subspace',`A=diag(9,${k},1). Maximize xᵀAx on unit x with x₁=0.`,k,'On the allowed plane the eigenvalues are k and 1; k≥2.'),
    ms('Spectral expansion','Let Q contain an orthonormal real eigenbasis of a symmetric A. Which hold?', ['QᵀAQ is diagonal.','The range of xᵀAx over unit x is bounded by the extremal eigenvalues.','All eigenvalues of every symmetric A are nonnegative.','A=Σλᵢqᵢqᵢᵀ.'],'ABD','Orthogonal diagonalization gives A and D, and the squared coordinate weights give B. Negative diagonal matrices disprove C.'),
    nat('Ignore antisymmetry',`For A=[${k},5;−5,2], evaluate (1,1)ᵀA(1,1).`,k+2,'The two cross terms cancel. The quadratic form uses only the symmetric part.'),
    mc('Energy under singular constraints','Which eigenvalue is relevant for the smallest energy under ‖z‖=1 and x=Qz, when Q has orthonormal columns?',['Largest eigenvalue of A','Smallest eigenvalue of A regardless of Q','Smallest eigenvalue of QᵀAQ','Largest eigenvalue of QQᵀ'],'C','Substitute x=Qz. The form becomes zᵀ(QᵀAQ)z on the unit sphere.')
  ],
  k => [
    nat('Nilpotent versus singular value',`Find the largest singular value of [0,${k};0,0].`,k,'AᵀA=diag(0,k²). Take the square roots of its eigenvalues.'),
    nat('Gram spectrum','AᵀA has eigenvalues 49,9,0. What is A’s second-largest singular value?',3,'Order the square roots, 7,3,0.'),
    ms('Different invariants','Which statements hold for every real matrix of the indicated shape?', ['AᵀA is positive semidefinite.','The number of positive singular values equals rank.','A square matrix and every similar matrix have the same singular values.','A real symmetric matrix has singular values equal to absolute eigenvalues, up to ordering.'],'ABD','The Gram identity gives A. Its kernel equals ker(A), giving B. For C compare [1,0;0,0] with its oblique projection version [1,t;0,0]. Orthogonal diagonalization proves D.'),
    mc('Input and output directions',`For A=[0,${k};0,0], choose a right and then left unit singular vector for its positive singular value.`,['e₁, e₂','e₂, e₁','e₂, e₂','e₁, e₁'],'B','The map reads e₂ and sends it along e₁, so Av=σu.'),
    nat('Oblique length',`For P=[1,${k};0,0], find σ_max(P)².`,1+k*k,'The map reads against (1,k), then writes along a unit direction. Its squared operator norm is 1+k².'),
    mc('General versus symmetric factors','Which decomposition works for every real rectangular A with both sets of nonzero directions orthonormal?',['A=Σλᵢqᵢqᵢᵀ with one basis','A=UΣVᵀ with nonnegative singular values','A=PΛP⁻¹','A=QQᵀ'],'B','SVD uses separate input and output directions and works for rectangular matrices.'),
    nat('Rank-one data',`u=(0,${k}), v=(3,4). Find the nonzero singular value of uvᵀ.`,5*k,'Multiply the lengths k and 5.'),
    ms('Changing Euclidean coordinates','What always preserves singular values of A?', ['Left multiplication by an orthogonal matrix','Right multiplication by an orthogonal matrix','Multiplying A by 2','Replacing A by Aᵀ, comparing the same min(m,n) values'],'ABD','Orthogonal changes preserve both lengths and the Gram spectrum. Transpose swaps singular directions. Multiplying by 2 doubles the positive singular values.'),
    nat('Truncated error',`A has singular values ${k+4},3,2. Find the squared Frobenius error of its truncated rank-one SVD.`,13,'The orthogonal discarded terms contribute 3²+2².'),
    mc('Which metric did you use?',`The same operator is expressed in skew coordinates by B=S⁻¹AS. Which statement is guaranteed?`,['Ordinary singular values of A and B agree','The eigenvalues agree','‖Bz‖ equals ‖Az‖ for every coordinate z','B is symmetric whenever A is symmetric'],'B','Similarity preserves the characteristic polynomial. In skew coordinates, physical lengths require carrying the metric.')
  ],
  k => [
    nat('Noise amplification',`A=diag(1,1/${10*k}). An observed error of 0.1 is along coordinate two. Find the reconstructed error magnitude along coordinate two.`,k,'Invert the stretch by multiplying by 10k.'),
    mc('Exact rank versus recovery',`A=diag(1,1/${100*k}). Which statement is true in exact arithmetic?`,['Rank is two','Rank is one','Rank depends on y','Rank is zero if there is noise'],'A','Both diagonal entries are nonzero. Noise changes estimation accuracy while exact rank remains two.'),
    nat('Condition number',`A=diag(${k},1/2). Find κ₂(A).`,2*k,'Divide the largest singular value by the smallest.'),
    ms('What small singular values do','In an SVD coordinate with σ>0 and measured uᵀy, which statements hold?', ['The exact inverse divides that reading by σ.','Smaller σ amplifies a fixed observation error more.','Setting one small singular value to zero keeps exact rank unchanged.','Dropping that direction can remove both noise and useful signal.'],'ABD','The reconstruction error is divided by σ. A positive value contributes one to rank, so C is false. Truncation erases whatever was in the chosen direction.'),
    nat('Ridge filter','A singular direction has σ=2, observed coordinate 5, and λ=1 in min ‖Ax−y‖²+λ‖x‖². Find the fitted coefficient.',2,'Use σ(uᵀy)/(σ²+λ)=10/5.'),
    mc('Which axis is unstable?',`A=diag(${k},0.001). With the same observation noise in both coordinates, which reconstruction has greater variance?`,['First coordinate','Second coordinate','Equal variances','Neither coordinate can be reconstructed exactly even without noise'],'B','The same noise is magnified by 1000 along coordinate two and by only 1/k along coordinate one.'),
    nat('Pseudoinverse norm',`A=diag(${k},0), y=(${2*k},5). What is the squared norm of the minimum-norm least-squares coefficient?`,4,'The first coefficient is two. The invisible coefficient is set to zero.'),
    mc('Noise threshold','A stated rule keeps singular directions with σ≥0.1. A has singular values 3,0.2,0.02. Which pair gives exact and retained ranks?',['(2,3)','(3,2)','(2,2)','(3,1)'],'B','All three values are positive. Exactly two pass the stated threshold.'),
    ms('Trade-offs near a bottleneck','For a fixed singular direction, which statements hold?', ['For λ>0, σ/(σ²+λ) is finite as σ→0.','Increasing λ can bias the estimate of a genuine coefficient toward zero.','Exact rank by itself specifies the amount of information in bits.','The noise level changes how accurately a given direction can be recovered.'],'ABD','The ridge factor approaches zero for fixed λ>0. Shrinkage introduces bias. Bits require a statistical model or coding assumptions beyond rank.'),
    nat('Residual after truncation',`A=diag(${k},0.01), y=(${2*k},3). Use only the first singular direction. Find the squared residual.`,9,'The fitted observation is (2k,0). Only the second observation remains in the residual.')
  ]
];
