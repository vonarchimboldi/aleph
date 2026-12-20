import {mc, ms, nat} from './question.mjs';

export const foundations = [
  k => [
    mc('Possible outputs','A sends (a,b) to (a+b,a+b). Which output is possible?', ['(0,1)','(2,2)','(2,3)','(1,0)'], 'B','Both output coordinates must be the same. Input (2,0) produces (2,2).'),
    nat('Unknown control',`The map (a,b) ↦ (a+b,a+b) gives output (${k+3},${k+3}). If a=3, find b.`,k,'The first coordinate gives a+b. Subtract the known value of a.'),
    ms('Null directions',`A=[1,${k};2,${2*k}]. Which vectors are in ker(A)?`,[`(${k},−1)`,'(1,0)',`(−${2*k},2)`,'(0,1)'],'AC','Check the equation x₁+kx₂=0. The second row is a multiple of the first. A and C satisfy it. B and D do not.'),
    mc('Basis choice','Consider columns (1,2,0), (2,4,0), and (0,0,1). Which pair spans their column space and is independent?',['First and second','Second and first minus second','First and third','Third and twice the third'],'C','The first and second columns are parallel. The third adds a new direction.'),
    mc('Subspace test',`Which set is a subspace of ℝ²?`,['x₁+x₂=1','x₁≥0','x₁²+x₂²=1',`x₂=${k}x₁`],'D','The last set is a line through zero, closed under sums and scaling. A and C exclude zero, and B fails closure under negative scaling.'),
    nat('Free variables','Two independent homogeneous equations constrain five real coordinates. What is the solution space dimension?',3,'Two pivot variables leave 5−2=3 free variables.'),
    ms('Same output','Suppose Ax₀=b is consistent. Which statements hold?', ['x₀+d also solves the system for every d in ker(A).','Every solution differs from x₀ by a vector in ker(A).','The solution set is always a subspace.','Two distinct solutions imply a nonzero vector in ker(A).'],'ABD','Subtract two equations to get a vector in the kernel. If b≠0 the solution set excludes zero, disproving C. The nonzero difference proves D.'),
    mc('Row elimination',`Solve x+y=${k+1} and 2x+2y=${2*k+3}. Which conclusion follows?`,['No solution','Exactly one','Infinitely many','Exactly two'],'A','Subtract twice the first equation from the second. This gives 0=1.'),
    nat('Independent directions',`Find the dimension of span{(1,0,${k}),(0,1,${k}),(1,1,${2*k})}.`,2,'The third vector is the sum of the first two. Their first two coordinates show independence.'),
    mc('Retrievable measurement',`You observe Ax=(x₁−${k}x₂,x₁−${k}x₂). Which scalar is determined for every input?`,['x₁','x₂',`2x₁−${2*k}x₂`,'x₁+x₂'],'C','The third choice doubles the visible reading. Adding multiples of (k,1) leaves Ax fixed while changing each other listed scalar.')
  ],
  k => [
    nat('Exact number of wires',`A=[1,${k},0;0,0,1;1,${k},1]. What is the smallest dimension through which A can factor linearly?`,2,'The first and third columns are independent and the second is a multiple of the first. The minimum factor dimension equals rank.'),
    mc('Read then write',`A=[1,${k};2,${2*k}]. Which encoder sends enough for the decoder t↦(t,2t)?`,[`t=x₁+${k}x₂`,'t=x₂','t=2x₁','t=x₁−x₂'],'A','Multiplying x by A gives exactly (x₁+kx₂,2(x₁+kx₂)).'),
    nat('Count erased directions','rank(B)=5 and dim(im(B)∩ker(A))=2. Find rank(AB).',3,'Restrict A to im(B). Its rank is the dimension of that domain minus the two erased directions.'),
    ms('Order of operations','For a compatible product AB, which statements always hold?', ['rank(AB)≤rank(A).','rank(AB)≤rank(B).','im(AB)⊆im(B), when all matrices are square.','If A is invertible, rank(AB)=rank(B).'],'ABD','The output lies in im(A). A can at most keep all of im(B). Invertible A keeps every direction in im(B). C fails when A rotates the output line of B.'),
    nat('Orthogonal bottlenecks',`A=diag(${k},0) and B=diag(0,${k+1}). Find rank(AB).`,0,'B writes onto the vertical line and A erases that whole line.'),
    mc('Survival after a drop','You may choose a second linear map after a rank-three map. Which condition ensures their composition retains rank three?',['The second map has rank at least three','The second map is injective on the first image','The second map has zero determinant','Their kernels have the same dimension'],'B','The exact obstruction is intersection of the first image with the second kernel. High overall rank alone does not rule out erasing that image.'),
    nat('Rows as recoverable measurements',`The rows of the observation matrix are (1,${k},0), (0,0,1) and (1,${k},1). How many independent linear measurements of x are recoverable?`,2,'The third row is the sum of the first two. Row-space dimension is two.'),
    ms('Reconstruct from a factor','A rank-r map is written BC with intermediate dimension r. Which statements must hold?', ['B has full column rank.','C has full row rank.','B and C are both square.','ker(BC)=ker(C).'],'ABD','Any deficient factor would force product rank below r. B is injective on the full intermediate space, giving the kernel identity. A rectangular factorization is possible.'),
    nat('Kernels with no overlap','B has rank 4. A is injective on a three-dimensional part of im(B) and erases a complementary one-dimensional part. Find rank(AB).',3,'The whole intersection with ker(A) is the erased one-dimensional part. Rank–nullity gives 4−1=3.'),
    mc('Required rank bound','A hidden layer has dimension 2. The input and output each have dimension 6. With only linear layers, which output map is impossible?',['A rank-one map','A rank-two map','The zero map','A rank-three map'],'D','Any product that passes through ℝ² has rank at most two.')
  ],
  k => [
    nat('Read and write',`u=(1,${k}), v=(2,−1), x=(3,2). What is the second coordinate of uvᵀx?`,4*k,'The reading is 2·3−2=4. Multiply it by the second component of u.'),
    mc('Which row is read?',`For A=(1,${k})(2,−1)ᵀ, which line is killed?`,['x₁=x₂','x₂=2x₁','x₁=2x₂','x₁=0'],'B','The scalar reading is 2x₁−x₂. The output vanishes exactly where the reading is zero.'),
    nat('Alignment',`Let A=u vᵀ, B=a bᵀ, with u=b=(1,0), v=(1,${k}), and a=(${k},−1). Find rank(AB).`,0,'The inner product vᵀa is k−k=0, so the composition is zero.'),
    ms('One rank-one map','For nonzero u,v in ℝ³, which statements about uvᵀ hold?', ['Its image equals span(u).','Its kernel equals v⊥.','Its kernel always equals u⊥.','Its rank equals one.'],'ABD','All outputs are multiples of u; all x perpendicular to v are killed. C needs the two directions to be parallel.'),
    nat('Update that destroys rank',`Let A=diag(${k},1,0). Add diag(−${k},0,0). Find the rank of the result.`,1,'The first nonzero axis is canceled. Only the second survives.'),
    mc('Update that adds rank','Starting from diag(1,0), which outer product increases rank?',['e₁e₂ᵀ','e₂e₁ᵀ','e₁e₁ᵀ','e₂e₂ᵀ'],'D','Only e₂e₂ᵀ adds an independent reading and writing along the missing axis.'),
    nat('Minimum number of outer products',`For diag(${k},1,1,0), find the fewest rank-one terms in an exact sum.`,3,'Each rank-one term contributes at most one image dimension, and the three nonzero diagonal entries each give a term.'),
    ms('Nonunique terms','For a fixed nonzero rank-one A=uvᵀ, which replacements always give the same matrix?', ['(2u,v/2)','(−u,−v)','(u,v+u)','(u/3,3v)'],'ABD','Reciprocal scalings leave the product the same. C adds uuᵀ, which is nonzero.'),
    mc('Bottleneck interaction','If lengths of v and a are fixed, when is |vᵀa| largest?',['At right angles','Only when their lengths are equal','When their directions are parallel or antiparallel','For every angle'],'C','The magnitude is ‖v‖‖a‖|cos θ|, which is largest at |cos θ|=1.'),
    nat('Second moments','For x₁=(2,1), x₂=(1,3), find the off-diagonal entry of x₁x₁ᵀ+x₂x₂ᵀ.',5,'The off-diagonal entry sums 2·1 and 1·3.')
  ],
  k => [
    nat('Pull back the score',`A=[1,${k};0,2] and y=(3,−1). Find the second component of Aᵀy.`,3*k-2,'Take the dot product of y with column two of A.'),
    mc('Left null space','For real A of size 4×3, what is ker(Aᵀ) perpendicular to?',['The columns of A in ℝ⁴','The rows of A in ℝ³','Every vector in ℝ⁴','ker(A) in ℝ³'],'A','Aᵀy lists dot products with the columns. Setting it to zero gives their orthogonal complement.'),
    ms('Gram matrix','For real A and G=AᵀA, which always hold?', ['G is symmetric.','xᵀGx≥0 for all x.','ker(G)=ker(A).','G is invertible for every A.'],'ABC','Use xᵀGx=‖Ax‖². A zero column is enough to make G singular, disproving D.'),
    nat('Feature overlap',`A has columns (${k},1,0) and (1,2,1). Find (AᵀA)₁₂.`,k+2,'The entry is the dot product between the two columns.'),
    mc('Complement dimension','A is 5×3 with rank 2. Which statement describes ker(Aᵀ)?',['Dimension 1 in ℝ³','Dimension 2 in ℝ⁵','Dimension 3 in ℝ⁵','Dimension 3 in ℝ³'],'C','Aᵀ has five input dimensions and rank two.'),
    nat('Elimination step',`For A=[2,1;${2*k},${k+3}]=LU with unit diagonal L and triangular factors, find L₂₁.`,k,'The first elimination multiplier is A₂₁/A₁₁=k.'),
    nat('Pivot after elimination',`For A=[2,1;${2*k},${k+3}]=LU with unit diagonal L, find U₂₂.`,3,'Subtract k times row one from row two. The second entry becomes k+3−k=3.'),
    ms('Transpose and product','For square A,B, which hold for every A,B and x,y of the same size?', ['(AB)ᵀ=BᵀAᵀ.','xᵀAy=(Aᵀx)ᵀy.','(AB)ᵀ=AᵀBᵀ.','(Aᵀ)ᵀ=A.'],'ABD','Transposing a product reverses the factor order. This also explains B. Noncommuting A and B disprove C.'),
    mc('Solve a triangular block','For [B,C;0,D][u;v]=[p;q] with square invertible diagonal blocks, where should the solve start?',['u=B⁻¹p','v=D⁻¹q','v=C⁻¹p','u=B⁻¹q'],'B','The bottom block equation is independent of u. Then solve Bu=p−Cv.'),
    nat('Detect an erased direction',`A has columns (1,${k}) and (2,${2*k}). What is dim ker(AᵀA)?`,1,'A has rank one. Equality of the kernels of A and AᵀA gives nullity one.')
  ],
  k => [
    nat('Norm after a quarter turn',`Q=[0,−1;1,0], x=(${k},1). Find ‖Qx‖².`,k*k+1,'Qx=(−1,k). Its squared norm agrees with that of x.'),
    mc('Identify an orthogonal map','Which matrix is orthogonal?',['[1,1;0,1]','[1,0;0,2]','[0,1;1,0]','[1,1;1,−1]'],'C','Its columns are unit and perpendicular. The last example has perpendicular columns of length √2.'),
    ms('The tall case','Q=[1,0;0,1;0,0]. Which statements hold?', ['QᵀQ=I₂.','QQᵀ=I₃.','‖Qx‖=‖x‖ for every x∈ℝ².','QQᵀ fixes (1,0,0).'],'ACD','Q embeds the coordinate plane. QQᵀ fixes that plane and erases the third coordinate, so B fails.'),
    nat('Shear and area',`Find det([1,${k};0,1]).`,1,'The triangular matrix has diagonal entries one. Its area multiplier is one despite changing some lengths.'),
    mc('Rotation or reflection?','Q=[0,1;1,0]. Which statement is true?',['It stretches all vectors','It reverses orientation','It maps both basis vectors to e₁','It is a projection onto a line'],'B','The columns swap. The determinant is −1 and Q preserves lengths.'),
    nat('Length in a skew basis',`S=[1,${k};0,1]. A vector has new coordinates (0,1). Find its old Euclidean squared length.`,k*k+1,'Multiply by S to obtain the old coordinates (k,1). The new coordinate entries alone do not give the old length.'),
    ms('Distance invariants','Apply the same square orthogonal Q to every point. Which quantities are preserved?', ['Pairwise distances','Angles between nonzero difference vectors','Every individual coordinate','Nearest-neighbour distance ties'],'ABD','Dot products of differences are preserved, so angles, distances and ties remain. A rotation can change any coordinate.'),
    mc('Coordinate representation','If x_old=Sx_new, which matrix represents A in the new coordinates?',['SAS⁻¹','SᵀAS for any S','S⁻¹AS','ASA⁻¹'],'C','Convert the input with S, apply A, then convert the output back with S⁻¹.'),
    nat('Two reflections','Find det(QR) if Q and R are planar reflections, each with determinant −1.',1,'Determinants multiply. The product preserves orientation.'),
    mc('Near-neighbour geometry',`With query (0,0), p=(1,0) and q=(0,${k}), what happens if the first coordinate is multiplied by ${k+1} everywhere?`,['p remains closer','q becomes closer','They tie','Both become the query'],'B','The two distances were 1 and k. They become k+1 and k. An unequal scale can change the ranking.')
  ]
];
