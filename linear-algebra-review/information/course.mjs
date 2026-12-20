const syllabus = 'https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf';
export const sources = {
  syllabus,
  papers: {
    2024: 'https://gate2026.iitg.ac.in/doc/download/2024/DA24S1.pdf',
    2025: 'https://gate2026.iitg.ac.in/doc/download/2025/DA2025.pdf',
    2026: 'https://gate2026.iitg.ac.in/doc/download/2026/QPs/DA.pdf'
  }
};
export const minutes = 90;
export const lessons = [
  {
    title:'What can a linear transformation preserve or destroy?', focus:'Subspaces, image, kernel and solving Ax = y',
    opener:'A sensor sends (a+b,a+b). Two different controls give exactly the same reading. Can you change the controls without changing either reading? Can the sensor ever report (4,5)?',
    worked:'The inputs (3,1) and (2,2) both give (4,4). Their difference (1,−1) is erased. Every possible output lies on the line spanned by (1,1), so (4,5) is impossible. To recover all inputs from (4,4), write x=(4,0)+t(1,−1).',
    sections:[
      ['The arrows you can produce','Read the columns of A as the images of the coordinate axes. Every output is a linear combination of these columns. Their span is the image. A basis is a list of independent vectors spanning the space. The image here has basis (1,1), even though A has two columns.'],
      ['The changes you can never see','The kernel is the set of differences d with Ad=0. If Ax=y has a solution x₀, every solution is x₀+d for d in the kernel. Row reduction keeps the solution set. A row 0=1 means inconsistent. A free variable gives a direction in the kernel.'],
      ['Compare three sensors','The identity returns both coordinates. The repeated sum returns one independent measurement. The zero matrix returns the same reading for every input. A subspace contains zero and is closed under addition and scaling. A nonzero translate of a kernel has the same directions and fails the zero test.']
    ],
    app:'With exact linear measurements, inputs are distinguishable precisely when their difference lies outside the kernel. A row of identical sensor readings can be redundant even if the display has many numbers.',
    cue:'For a blank on Mock 3, the first line to try is “Which vectors are mapped to zero or stay fixed?”',
    visual:'map', anchor:'2025',
    reflection:'Write a possible output, an impossible output, and a change that the sensor cannot see.'
  },
  {
    title:'How does rank encode information under composition?', focus:'Rank factorization, rank–nullity and the product rank formula',
    opener:'A four-wire cable is too expensive. Your box A outputs four numbers, but its outputs always lie in a two-dimensional plane. Can the second box reproduce Ax exactly if the cable carries only two real numbers?',
    worked:'A=[2,4;3,6] sends x to (2,3)(x₁+2x₂). Send x₁+2x₂ through one wire, then multiply by (2,3). A second map with kernel span(2,3), such as the row (3,−2), erases the entire stream.',
    sections:[
      ['A minimum-size linear bottleneck','Take r independent columns of A as the columns of B. The jth column of C gives the coordinates of column j of A in that basis, so A=BC and Cx contains r numbers. For any intermediate dimension k, im(BC) lies in im(B), so rank(A)≤k.'],
      ['Count what survives the second box','For AB, B acts first. Restrict A to im(B). The kernel of that restricted map is im(B)∩ker(A). Rank–nullity on that domain gives rank(AB)=rank(B)−dim(im(B)∩ker(A)). Square matrices are unnecessary.'],
      ['Read the rank from either side','Rank equals column-space dimension and row-space dimension. Accessible linear measurements of x are exactly the row-space directions when only Ax is known. Two rank-one maps can compose to rank one or zero, depending on alignment.']
    ],
    app:'Stacking linear layers with no nonlinear activation gives one linear map. Any narrow hidden layer limits the exact rank. The relative orientation of its output and the next layer’s kernel decides whether the bound is attained.',
    cue:'Name the intermediate space before calculating entries of a product.', visual:'composition', anchor:'2025',
    reflection:'Explain why a large output dimension can coexist with a one-dimensional bottleneck.'
  },
  {
    title:'Can every matrix be built from rank-one operations?', focus:'Outer products, updates, rank and nonuniqueness',
    opener:'A device takes one reading vᵀx and uses it to turn a pointer in direction u. What matrix implements this? What must line up for a second such device to respond?',
    worked:'For u=(1,2), v=(3,−1), first measure 3x₁−x₂. Then write that amount along (1,2), giving uvᵀ=[3,−1;6,−2]. A map whose reading direction is (2,−1) sees zero from this pointer.',
    sections:[
      ['Read, scale and write','Each column of uvᵀ is a multiple of u. For nonzero u and v, its image is span(u) and its kernel is v⊥. The product (uvᵀ)(abᵀ) is u(vᵀa)bᵀ. For fixed lengths, |vᵀa| is largest when a and v are parallel or antiparallel.'],
      ['Build a matrix by adding elementary maps','Write a rank factorization A=BC. Column i of B times row i of C gives one outer product. Summing r terms reproduces A. The image of any sum of k rank-one matrices is in the span of their k output directions, so r is the minimum.'],
      ['Watch what an update does','Adding a rank-one matrix changes rank by at most one. Starting at diag(1,0), adding diag(0,1) increases rank, adding diag(2,0) leaves rank unchanged, and adding diag(−1,0) decreases it. The decomposition is usually nonunique. Even one term is unchanged under u→cu, v→v/c for c≠0.']
    ],
    app:'One observation x contributes xxᵀ to a sum of second moments. A dataset builds a covariance matrix by adding such terms for centered observations. Day 9 asks whether a decomposition can use orthogonal reading and writing directions.',
    cue:'For rank-one updates, write what changes along u and what happens on the perpendicular directions.', visual:'outer', anchor:'2026',
    reflection:'Give a rank-one update that cancels a direction, and explain which measurement causes the cancellation.'
  },
  {
    title:'Why do transposes and inner products arise?', focus:'Adjoints, orthogonal complements and Gram matrices',
    opener:'You score Ax by taking its dot product with y. Could you move the entire scoring rule back to the input and apply it directly to x?',
    worked:'Let A=[1,2;0,1] and y=(3,−1). Scoring the output gives 3(x₁+2x₂)−x₂=3x₁+5x₂. The input-side scoring vector is Aᵀy=(3,5).',
    sections:[
      ['Moving a measurement across a map','Expanding the sum gives yᵀAx=(Aᵀy)ᵀx. Thus y is perpendicular to all outputs exactly when Aᵀy=0. Likewise ker(A) is perpendicular to every row, so ker(A)=row(A)⊥. The four spaces pair by orthogonal complement in the appropriate input or output domain.'],
      ['The matrix of pairwise dot products','The ij entry of G=AᵀA is the dot product of columns i and j. For each x, xᵀGx=‖Ax‖²≥0. Therefore ker(G)=ker(A) and rank(G)=rank(A). The identity uses real matrices and the Euclidean dot product.'],
      ['Solve with blocks when structure is visible','A block matrix applies linear maps to groups of coordinates. For [B,C;0,D], first solve Dv=r₂ and substitute in Bu=r₁−Cv. Elimination produces a triangular solve. For [2,1;4,5], subtract twice row 1 from row 2, so A=LU with L=[1,0;2,1] and U=[2,1;0,3].']
    ],
    app:'In linear regression, X maps coefficients to predictions. Applying Xᵀ to a residual collects how each feature aligns with that residual. Day 15 uses that observation to find the best fit.',
    cue:'For an unfamiliar rectangular matrix, name the domain of Aᵀ before using it.', visual:'transpose', anchor:'2025',
    reflection:'Explain how ‖Ax‖² lets you read ker(A) from AᵀA without finding eigenvalues.'
  },
  {
    title:'Which transformations preserve geometry?', focus:'Orthogonal maps, distances, orientation and basis changes',
    opener:'A phone rotates its axes while measuring the same motion. What should stay the same? How could you check whether a proposed change of coordinates stretches an arrow?',
    worked:'Q=[0,−1;1,0] sends (2,1) to (−1,2). Both lengths are √5. The columns are perpendicular unit vectors, so QᵀQ=I. With R=[1,1;0,1], the second basis vector acquires length √2, so R is a shear, not an orthogonal map.',
    sections:[
      ['Preserve every dot product','If QᵀQ=I, (Qx)ᵀ(Qy)=xᵀy. Norms, distances and angles follow. Conversely, if all norms are preserved, expanding ‖Q(x+y)‖² recovers all dot products. A square Q then has inverse Qᵀ. A tall matrix may have orthonormal columns while QQᵀ differs from the identity.'],
      ['Keep the map and change its description','If columns of S are the new basis in old coordinates, x=Sx_new. The same operator becomes S⁻¹AS. If S is orthogonal, lengths in both coordinate systems are read by the ordinary Euclidean formula. With a skew basis, old Euclidean length becomes √(x_newᵀSᵀSx_new).'],
      ['Use determinant for orientation and area','In two dimensions, |det(A)| multiplies area. An orthogonal matrix has determinant +1 or −1. Rotations preserve orientation, reflections reverse it. A shear can preserve area while changing individual lengths.']
    ],
    app:'An orthogonal rotation of every data point preserves nearest-neighbour distances. Rescaling one feature can change the neighbours. That distinction will matter in PCA and clustering.',
    cue:'Check column lengths and pairwise dot products before applying Q⁻¹=Qᵀ.', visual:'rotation', anchor:'2025',
    reflection:'Give one matrix that preserves area and one that preserves every length. Explain the difference.'
  },
  {
    title:'How do projections separate information?', focus:'Images, annihilated components, oblique projections and least squares',
    opener:'A signal mixes motion along a known line and sideways noise. How can you keep the part along the line and throw away the sideways component?',
    worked:'Take u=(1,2) and x=(3,1). The retained component is Px=u(uᵀx)/(uᵀu)=(1,2). The remainder is (2,−1), perpendicular to u. P²=P because a second application leaves the retained vector unchanged.',
    sections:[
      ['Project, then inspect the residual','P=uuᵀ/(uᵀu) projects orthogonally onto a nonzero u. With orthonormal basis columns Q, use P=QQᵀ. For independent but nonorthonormal columns X, solve XᵀXc=Xᵀx to make x−Xc perpendicular to the span. Thus P=X(XᵀX)⁻¹Xᵀ in the full column-rank case.'],
      ['Separate two complementary parts','Any idempotent P fixes im(P). I−P fixes ker(P) and annihilates im(P). If P is also symmetric, kernel and image are perpendicular. In [1,2;0,0], the image is the horizontal axis and the discarded line is span(−2,1). This is an oblique projection.'],
      ['A short route through constrained optimization','If x lies in a subspace S, aᵀx=(P_Sa)ᵀx. For unit x, its maximal squared value is ‖P_Sa‖² by Cauchy–Schwarz. This finds the right direction before introducing any multipliers. For nested orthogonal projectors, decompose the space into the smaller subspace, the extra directions, and the perpendicular complement.']
    ],
    app:'Fitted values in least squares are a projection. The residual measures what the chosen features cannot fit. A centered vector can be obtained by projecting away the all-ones direction.',
    cue:'For each MSQ option, say which vector or subspace would make it true or false.', visual:'projection', anchor:'2026',
    reflection:'Explain how to recognize an orthogonal projection by what happens to its image and its kernel.'
  },
  {
    title:'What does repeated application reveal about a matrix?', focus:'Eigenvalues, invariant lines, characteristic polynomial and Cayley–Hamilton',
    opener:'A map copies the vertical coordinate to the horizontal axis. Which parts survive one pass, and which survive a second pass?',
    worked:'A=[0,1;0,0] sends (x,y) to (y,0). A²=0. det(tI−A)=t² and zero is the only eigenvalue. The eigenspace is the horizontal line, so there are too few eigenvectors for a diagonalization.',
    sections:[
      ['A direction that the map preserves','An eigenvector v≠0 satisfies Av=λv. λ=0 still gives an eigenvector when v lies in ker(A). The roots of det(tI−A) are the eigenvalues. Repeated roots need a separate check of eigenspace dimension.'],
      ['Find a relation that reduces powers','Cayley–Hamilton says the matrix satisfies its own characteristic polynomial. For a 2×2 matrix, A²−tr(A)A+det(A)I=0. If det(A)≠0, rearrange to express A⁻¹ using A and I. A diagonalization, when available, raises each diagonal entry to a power.'],
      ['Follow a single interaction','For Aθ=e₁(cos θ,sin θ)ᵀ, rank stays one. One eigenvalue is cos θ, the other zero. Aθ²=cos θ Aθ, so Aθᵏ=(cos θ)ᵏ⁻¹Aθ for k≥1. At 90 degrees it transmits y once and erases it on the next pass.']
    ],
    app:'In a linear state-update model, an eigenvector stays on its line and its coordinate changes by λ each step. Powers can behave differently when a matrix lacks an eigenbasis. Day 9 distinguishes a single step’s stretching from the eigenvalues.',
    cue:'Try a first application and a second one before evaluating a large power.', visual:'iteration', anchor:'2024',
    reflection:'Give an example with two zero eigenvalues that still passes a nonzero input to a nonzero output.'
  },
  {
    title:'What geometry does a quadratic form induce?', focus:'Symmetric spectral decomposition, definiteness and constrained extrema',
    opener:'A spring assembly stores energy q(x)=3x₁²+2x₁x₂+3x₂². Which unit displacement stretches it least? Where does the cross term go if you rotate the axes?',
    worked:'Q=[3,1;1,3] has unit directions q₁=(1,1)/√2 and q₂=(1,−1)/√2, with eigenvalues 4 and 2. If x=aq₁+bq₂, the energy is 4a²+2b². On the unit circle it ranges from 2 to 4.',
    sections:[
      ['Turn coefficients into a symmetric matrix','Write xᵀAx. Each off-diagonal pair contributes twice the symmetric entry, so put half of a cross-term coefficient on each side of the diagonal. For any real A, xᵀAx=xᵀ(A+Aᵀ)x/2.'],
      ['Resolve into orthogonal directions','The real spectral theorem gives A=Σ λᵢqᵢqᵢᵀ for symmetric A, with orthonormal qᵢ. Then xᵀAx=Σλᵢ(qᵢᵀx)². All positive means positive definite. All nonnegative means positive semidefinite. Mixed signs produce both positive and negative values.'],
      ['Find extrema using a weighted average','On the unit sphere the squared coordinates sum to one. The quadratic form is a weighted average of eigenvalues, so its global minimum and maximum are the smallest and largest eigenvalues. For a constraint x=Qz with orthonormal columns Q, apply the same reasoning to QᵀAQ.']
    ],
    app:'For a covariance Σ, aᵀΣa is the variance of the measurement aᵀX. For a quadratic loss near its optimum, the eigenvectors of a symmetric Hessian identify the high- and low-curvature directions.',
    cue:'On an MSQ, try a vector along a suspected negative direction before claiming positive semidefiniteness.', visual:'ellipse', anchor:'2026',
    reflection:'Give the easiest witness that rules out positive definiteness for a matrix with a zero eigenvalue.'
  },
  {
    title:'How do eigenvalues and singular values differ?', focus:'Derive the SVD, stretching, square and rectangular maps',
    opener:'The map [0,1;0,0] has two zero eigenvalues. Yet (0,1) becomes (1,0) with the same length. Which numbers describe this one-step stretch?',
    worked:'AᵀA=diag(0,1). Its unit eigenvector v=(0,1) has eigenvalue 1, giving σ=1. Then u=Av/σ=(1,0). The other direction is in the kernel, so A=uvᵀ is its compact SVD.',
    sections:[
      ['Derive the factors from lengths','Diagonalize real symmetric AᵀA. It is positive semidefinite, and its orthonormal eigenvectors vᵢ give input directions. Take σᵢ=√λᵢ(AᵀA). For σᵢ>0 set uᵢ=Avᵢ/σᵢ. Their dot products are δᵢⱼ because vᵢᵀAᵀAvⱼ=λⱼδᵢⱼ. The zero directions are killed.'],
      ['Compare three decompositions','A general rank-one sum acts by arbitrary reading and writing directions. The real symmetric spectral sum uses the same orthonormal axes on both sides and signed λᵢ. The compact SVD uses orthonormal input and output axes and nonnegative σᵢ for any rectangular map. Complete the bases if you need the full form.'],
      ['Preserve a spectrum or preserve a metric','Similarity S⁻¹AS preserves eigenvalues. Singular values stay unchanged under left and right orthogonal changes. A skew coordinate basis requires carrying the metric. As Euclidean matrices, A_t=[1,t;0,0] has eigenvalues 1,0 and largest singular value √(1+t²). For uvᵀ, the possibly nonzero eigenvalue is vᵀu and the nonzero singular value is ‖u‖‖v‖. Real symmetric matrices have singular values |λᵢ|.']
    ],
    app:'A low-rank approximation keeps the strongest singular directions. With Aθ from Day 7, the nonzero singular value is always 1 even when its eigenvalue is zero. Rotating the reading direction changes iteration, while one direction is still copied with full length.',
    cue:'Compute AᵀA for a length question and det(tI−A) for an eigenvalue question.', visual:'iteration', anchor:'2024',
    reflection:'Explain how rank one, all-zero eigenvalues and a singular value of one coexist.'
  },
  {
    title:'When is surviving information recoverable?', focus:'Noise amplification, conditioning and regularization',
    opener:'Your second sensor divides the true signal by 1000. It also adds noise of size 0.01. Could you safely restore the original by multiplying the reading by 1000?',
    worked:'With A=diag(1,0.001) and y=Ax+η, the second reconstruction error is η₂/0.001. An error of 0.01 in the observation becomes 10 in x₂, even though A is exactly invertible.',
    sections:[
      ['Read noise in singular coordinates','If Avᵢ=σᵢuᵢ, the observation along uᵢ is σᵢ times the input coordinate plus the noise along uᵢ. Recovering that coordinate divides by σᵢ. For an invertible square matrix, κ₂=σ_max/σ_min. For noiseless rank-deficient systems the pseudoinverse uses reciprocal nonzero singular values and takes zero in invisible input directions.'],
      ['Choose the bias you can afford','Truncated SVD drops selected small singular directions. Ridge solves min ‖Ax−y‖²+λ‖x‖², giving coordinate σᵢ(uᵢᵀy)/(σᵢ²+λ). Large λ damps useful directions as well. For λ>0, tiny σᵢ no longer causes a huge inverse multiplier.'],
      ['Distinguish rank from a noise-based decision','Exact rank counts surviving dimensions. A usable rank depends on signal size, noise size and the objective. Rank has no units of bits. A noise threshold can be a decision rule when specified, even if the matrix has full rank.']
    ],
    app:'Weak directions in a regression design can make coefficients swing when targets change slightly. Regularizing trades exact fit for stability. A validation set can help choose how much shrinkage is useful for prediction.',
    cue:'For an error in one observed coordinate, compute its amplification before declaring a system stable.', visual:'noise', anchor:'2026',
    reflection:'Describe one input distribution where it would be costly to discard a small singular direction.'
  },
  {
    title:'How does linear algebra determine a Gaussian cloud?', focus:'Covariance, principal axes, Gaussian transformations and whitening',
    opener:'A cloud of temperature and pressure measurements forms a tilted ellipse. Which direction has the largest variance? Can you transform the cloud back to a circle?',
    worked:'For Σ=[5,4;4,5], the directions (1,1)/√2 and (1,−1)/√2 have variances 9 and 1. A fixed Mahalanobis contour has semiaxis lengths proportional to 3 and 1.',
    sections:[
      ['Track a linear measurement','If X has covariance Σ, then Var(aᵀX)=aᵀΣa. Under Y=BX+d, the covariance becomes BΣBᵀ. The shift d changes the mean and leaves covariance unchanged. A normal vector remains normal under a linear transformation, possibly degenerate.'],
      ['Read an ellipse from the spectrum','For positive definite Σ=QΛQᵀ, a contour of the Gaussian density satisfies (x−μ)ᵀΣ⁻¹(x−μ)=c. Directions come from Q and axis lengths are √(cλᵢ). Whitening by Λ⁻¹ᐟ²Qᵀ produces identity covariance. Zero-variance directions require restriction to the positive spectrum.'],
      ['Separate uncorrelated and independent','Jointly Gaussian coordinates with zero covariance are independent. For general distributions, zero covariance allows nonlinear dependence. As a counterexample, for symmetric Z, Z and Z² can be uncorrelated and dependent.']
    ],
    app:'Simulate a desired Gaussian covariance by stretching independent standard normal coordinates by √λᵢ, then rotating by Q and shifting by μ. The resulting cloud shows which dimensions concentrate together.',
    cue:'Always ask whether the numbers are variances, standard deviations or contour axis lengths.', visual:'gaussian', anchor:'2026',
    reflection:'Explain why a variance ratio of 9 translates to an axis-length ratio of 3.'
  },
  {
    title:'Why is PCA optimal for squared reconstruction error?', focus:'Centered data, variance maximization, reconstruction and the SVD',
    opener:'Store one number per centered 2D observation. You must reconstruct the point on a line through the origin. Which line minimizes total squared reconstruction error?',
    worked:'For covariance diag(9,1), keeping the first coordinate captures variance 9 and leaves squared error 1 per observation on average. Keeping the second coordinate leaves error 9. Rotating between them gives a weighted average.',
    sections:[
      ['Connect two equivalent objectives','For an orthogonal projector P, ‖x‖²=‖Px‖²+‖(I−P)x‖². Average across centered observations. The total is fixed, so minimizing squared reconstruction error equals maximizing captured variance. For one unit q this is qᵀΣq, largest at a top eigenvector.'],
      ['Keep a k-dimensional space','If Σ has eigenvectors qᵢ and ordered eigenvalues λᵢ, captured variance is Σλᵢ‖Pqᵢ‖². Each weight lies between 0 and 1 and they sum to k. Put the weight on the k largest eigenvalues. The error is the sum of the rest. Ties at the cutoff allow multiple optimal spaces.'],
      ['Compute it without a covariance detour','For centered data X with observations as rows and covariance XᵀX/n, the right singular vectors of X are principal axes and variances are σᵢ²/n. PCA scores are projections onto these axes. When reconstructing original observations add the mean back. Changing units can change the chosen direction.']
    ],
    app:'Squared reconstruction is one criterion. A low-variance direction can still predict a target well. Standardizing or rotating the features changes different things: rotations preserve Euclidean geometry while unequal scaling changes the problem.',
    cue:'Write the error objective and the centered matrix before picking an eigenvector.', visual:'pca', anchor:'2025',
    reflection:'Make up a two-feature dataset where the best reconstruction direction ignores the classification signal.'
  },
  {
    title:'How are clustering, projection and spectral optimization related?', focus:'Centroid projection, within-cluster scatter and relaxed discrete optimization',
    opener:'Assign each point to a group and replace each point by the group mean. What information stays? Why can relaxing the group rules produce an eigenvector problem?',
    worked:'For 1D observations (0,2,6,8), the groups {0,2} and {6,8} have means 1 and 7, with total squared error 4. Replacing each observation by its group mean is a projection onto vectors constant within each group.',
    sections:[
      ['Write a partition as a projection','Use one indicator column per nonempty group, with entries 1/√size for its members. The columns of H are orthonormal. HHᵀX replaces each row by its cluster mean. For fixed assignments this minimizes squared distance to the assigned center.'],
      ['See the connection and the added constraint','The fitted energy is ‖HᵀX‖²_F, so minimizing within-cluster squared error amounts to maximizing this energy. Relax H to arbitrary orthonormal columns and solve a spectral problem for XXᵀ. For centered X, the normalized all-ones direction belongs to every assignment span and captures zero energy, so a tighter relaxation keeps this direction and optimizes the remaining k−1. Rounded labels need not be globally optimal.'],
      ['Change the geometry and check the answer','Feature scale changes k-means distances and can change the best partition. Orthogonal rotations keep all distances and objectives. In graph clustering the analogous smoothness objective is fᵀLf=Σ_edges wᵢⱼ(fᵢ−fⱼ)², with each undirected edge counted once. Relaxing discrete labels and excluding the constant direction brings in small Laplacian eigenvalues. This last step is enrichment.']
    ],
    app:'PCA makes a subspace for reconstruction. K-means constrains its fitted values to a small set of repeated centers. Spectral relaxation helps propose groupings, and labels still need a discrete decision.',
    cue:'Use a small example to check what gets averaged when changing feature units.', visual:'clusters', anchor:'2025',
    reflection:'Name one constraint that the spectral relaxation removes and one reason you would check the rounded result.'
  },
  {
    title:'Why do Gaussian quadratic forms give degrees of freedom?', focus:'Gaussian orthogonal projections, chi-square, independence and residuals',
    opener:'Project a vector of independent standard normal readings onto an r-dimensional space. How many independent squared readings remain in its energy?',
    worked:'For Z=(Z₁,Z₂,Z₃) with independent standard normals, projection onto the first two axes gives energy Z₁²+Z₂², a χ²₂ variable. An orthogonal rotation gives the same distribution for any two-dimensional subspace.',
    sections:[
      ['Rotate to see independent normals','If Z∼N(0,I), any orthogonal rotation remains N(0,I), so the rotated coordinates are independent standard normals. For symmetric idempotent P of rank r, diagonalize P into r ones and zeros. Then ZᵀPZ=‖PZ‖²∼χ²_r. An arbitrary symmetric matrix gives a weighted sum of squared normals instead.'],
      ['Separate two disjoint sets of coordinates','If P and Q are orthogonal projectors with PQ=0, their images are orthogonal. Complete orthonormal bases in both images. The two energies use disjoint independent Gaussian coordinates and are independent. Without a Gaussian assumption orthogonality alone guarantees zero cross-covariance for isotropic noise, and independence can fail.'],
      ['Recover the degrees of freedom for variance','For n iid N(μ,σ²) observations, J=11ᵀ/n has rank one. I−J centers and has rank n−1. Centering erases the unknown mean, so Σ(Xᵢ−X̄)²/σ²∼χ²_(n−1), and it is independent of the mean by the complementary projections.']
    ],
    app:'In a Gaussian linear model with fixed design rank r, the residual projector has rank n−r and removes the fitted mean. Dividing residual sum of squares by the error variance gives χ²_(n−r).',
    cue:'Compute the projector’s rank and check the distribution of the rotated coordinates before naming a distribution.', visual:'gaussian', anchor:'2026',
    reflection:'Give the matrix reason estimating an intercept uses one degree of freedom.'
  },
  {
    title:'Can we reconstruct linear models from these ideas?', focus:'Least squares, identifiability, sampling variance, and ridge',
    opener:'Two identical columns of a design matrix can give many coefficient vectors with the same predictions. Which quantities can you estimate reliably? What happens if the columns are nearly identical?',
    worked:'Take X=[1,1;1,1;0,0] and y=(1,3,2). The column space is span(1,1,0); its projection of y is (2,2,0). All coefficients with β₁+β₂=2 are minimizers. The minimum-norm pair is (1,1). The residual (−1,1,2) is perpendicular to both columns.',
    sections:[
      ['Determine what is identified','Predictions Xβ live in col(X). The least-squares fit is the orthogonal projection of y onto that space. Coefficients are unique exactly when ker(X)={0}. A linear contrast aᵀβ is identified by fitted values when a belongs to row(X).'],
      ['Recover the normal equations and the minimum-norm fit','An optimum has Xᵀ(y−Xβ)=0. Full column rank gives β̂=(XᵀX)⁻¹Xᵀy. In general take the compact SVD and set β̂=X⁺y=Σ vᵢ(uᵢᵀy)/σᵢ, which has zero coefficient in the invisible directions. Reciprocals of small singular values amplify noise.'],
      ['See the geometry of uncertainty','With fixed X and independent errors of mean zero and common variance σ², full-rank OLS has covariance σ²(XᵀX)⁻¹. Along vᵢ it has variance σ²/σᵢ². Ridge damps weak directions. With Gaussian errors, residual energy after projection uses n−rank(X) degrees of freedom.']
    ],
    app:'A good linear-model analysis checks predictive fit, coefficient identifiability and uncertainty separately. Diagnose a tiny singular value before treating a fitted coefficient as evidence for an effect.',
    cue:'Finish by comparing the rank-one sum, symmetric spectral expansion, and SVD from memory, and state one question answered by each.', visual:'regression', anchor:'2026',
    reflection:'Explain how the same model can have stable fitted values and unstable individual coefficients.'
  }
].map((item,index) => {
  const date = new Date(Date.UTC(2026,11,21+index)).toISOString().slice(0,10);
  const day = index+1;
  const code = String(day).padStart(2,'0');
  return {...item, day, date, href:`/linear-algebra-review/information/day-${code}.html`, pdf:`day-${code}-concepts.pdf`};
});
