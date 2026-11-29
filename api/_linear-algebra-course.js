// Server-only authored course source. Diagnostic keys are not included in public lesson assets.
export const linearAlgebraRoundOne = [
  {
    "title": "Linear systems: elimination and the shape of the solution set",
    "goal": "Decide consistency, describe all solutions and handle parameters without losing exceptional cases.",
    "families": [
      "Row reduction and pivot columns",
      "Zero, one or infinitely many solutions",
      "Homogeneous versus affine solution sets",
      "Parameters that change rank or consistency",
      "Particular solution plus null-space solution"
    ],
    "recall": "Multiply a small matrix by a vector. Explain what an augmented matrix records and why the right-hand-side column is not another variable.",
    "cycles": [
      {
        "question": "Which changes preserve the equations we are solving?",
        "text": "An equation describes a set of possible variable values. Swapping equations, multiplying one equation by a nonzero scalar, or adding a multiple of one equation to another preserves the common solution set. Gaussian elimination uses these operations to reveal variables that are determined by others. A pivot is a leading nonzero entry in an echelon row. A variable without a pivot can be chosen freely, provided the remaining equations are then satisfied.",
        "worked": "For x+y=3 and 2x+3y=8, subtract twice the first equation from the second. The second equation becomes y=2; substitute into the first to get x=1. In augmented form, [1,1|3; 2,3|8] becomes [1,1|3; 0,1|2]. The row operation changed the presentation, not the solution.",
        "tryit": "Reduce x+y=4 and 2x+2y=8. Choose a free variable and describe every solution.",
        "check": "The second row reduces to 0=0. Set y=t and obtain (x,y)=(4−t,t), with real t. The redundant equation does not create a second pivot.",
        "repair": "Write what the final row says as an ordinary equation before deciding whether it is redundant or contradictory."
      },
      {
        "question": "How can a single zero row distinguish freedom from impossibility?",
        "text": "A row [0,…,0|0] adds no restriction. A row [0,…,0|c] with c≠0 is a contradiction, so no solution exists. If there is no contradiction, every free variable contributes one parameter. For a homogeneous system Ax=0 the zero vector always works, so it cannot be inconsistent. For Ax=b, any two solutions differ by a null-space vector: if Ax₀=b and Az=0, then A(x₀+z)=b.",
        "worked": "Compare x+y=2, 2x+2y=4 with x+y=2, 2x+2y=5. The first leaves y free. The second reduces to 0=1. In the first, (2,0) is one particular solution and t(−1,1) gives the homogeneous part.",
        "tryit": "When could a homogeneous system have exactly one solution?",
        "check": "When every variable is a pivot variable, its null space is {0}. The unique solution is then zero.",
        "repair": "Count variable columns and pivots separately; never count the augmented column as a variable."
      },
      {
        "question": "What must we check before dividing by a parameter?",
        "text": "An elimination step that divides by a−2 assumes a≠2. Keep the excluded case and return to the undivided equation to analyze it. This is the reason parameter questions need cases: one formula cannot silently cover a value at which its denominator vanishes.",
        "worked": "For x+y=1 and x+ay=2, subtraction gives (a−1)y=1. If a≠1, y=1/(a−1) and x=1−y. If a=1 the equation becomes 0=1, so there is no solution.",
        "tryit": "How would the exceptional case change if the second right side were 1 instead of 2?",
        "check": "At a=1 the second equation duplicates the first, giving infinitely many solutions. Away from1 the solution is y=0,x=1.",
        "repair": "Circle each parameter expression you divide by and write its zero case in a separate line."
      }
    ],
    "questions": [
      {
        "prompt": "Solve x+2y−z=1, 2x+4y−2z=2, 3x+6y−3z=3. Give a parametric solution, rank and number of free variables.",
        "solution": "The second and third equations are multiples of the first. Set y=s,z=t. Then x=1−2s+t. Solutions are (1,0,0)+s(−2,1,0)+t(1,0,1), s,t real. Rank1, two free variables.",
        "skill": "systems-elimination"
      },
      {
        "prompt": "Classify x+y=1, 2x+ay=b for every real pair(a,b). Give the solution formula in the unique-solution case.",
        "solution": "Subtract twice the first equation: (a−2)y=b−2. If a≠2, y=(b−2)/(a−2), x=1−y, unique. If a=2,b=2, infinitely many (1−t,t). If a=2,b≠2, no solution. Do not divide by a−2 in its zero case.",
        "skill": "systems-parameters"
      },
      {
        "prompt": "A=[1,2;2,4], b=(3,6). Find one particular solution and a basis for the homogeneous solutions. Is the complete set of solutions to Ax=b a vector subspace?",
        "solution": "x₀=(3,0); null space is span{(−2,1)}. Complete solution set is (3,0)+t(−2,1). It is not a vector subspace because it does not contain zero: A0≠b.",
        "skill": "systems-affine"
      },
      {
        "prompt": "A=[1,1,1;0,1,2;0,0,0]. Find its reduced row echelon form, solve Ax=0 and count pivots.",
        "solution": "Subtract row2 from row1 to get [1,0,−1;0,1,2;0,0,0]. Set x₃=t, then x₁=t,x₂=−2t. Null space span{(1,−2,1)}; two pivots.",
        "skill": "systems-rref"
      },
      {
        "prompt": "Solve x+y=2,x−y=0, then solve the corresponding homogeneous system. Explain why the first has a unique solution even though it does not contain zero.",
        "solution": "Adding gives2x=2, so x=y=1. The homogeneous system has only(0,0). Uniqueness is controlled by the null space being zero; containing zero is a different question, governed by the right-hand side.",
        "skill": "systems-uniqueness"
      }
    ]
  },
  {
    "title": "Span, independence, bases and dimension",
    "goal": "Find economical descriptions of spaces and distinguish a subspace from a shifted set.",
    "families": [
      "Subspace tests and counterexamples",
      "Span membership and linear dependence",
      "Extracting and extending a basis",
      "Sums and intersections",
      "Matrix, polynomial and real-versus-complex vector spaces"
    ],
    "recall": "Explain what a linear combination is. Recover the difference between a homogeneous solution set and a translated one from Day1.",
    "cycles": [
      {
        "question": "Which sets allow us to add and scale without leaving them?",
        "text": "A real vector subspace contains zero and is closed under addition and multiplication by every real scalar. A set described by homogeneous linear equations is a subspace because those operations preserve the equations. A shifted equation may fail at zero. One counterexample disproves a subspace claim; a few successful trials do not prove it.",
        "worked": "In R², x+y=0 gives vectors(t,−t), a line through zero. The equation x+y=1 is a parallel shifted line and excludes zero. The union of the two coordinate axes contains zero but is not closed under addition: (1,0)+(0,1)=(1,1) leaves the union.",
        "tryit": "Is the set of polynomials p of degree at most2 satisfying p(0)=0 a subspace? Give a basis.",
        "check": "Yes. Such polynomials are at+bt². Basis{t,t²}, dimension2.",
        "repair": "Test zero first, then write a general element and check addition/scaling rather than guessing from a picture."
      },
      {
        "question": "How do we remove a redundant vector?",
        "text": "The span of a list is the collection of all its linear combinations. A list is independent if the only combination producing zero uses all zero coefficients. A basis is an independent list spanning the space. To extract a basis from columns of a matrix, row-reduce to locate pivot columns, then select those columns from the original matrix. Row operations preserve dependence relations among columns but change the columns themselves.",
        "worked": "Take v₁=(1,0),v₂=(0,1),v₃=(2,3). Since v₃=2v₁+3v₂, the third vector is redundant. The first two span R² independently and form a basis. To extend a basis of a smaller subspace, add a vector outside the current span.",
        "tryit": "Are (1,1,0) and(2,2,0) a basis of their span?",
        "check": "No: the second is twice the first. Either nonzero vector alone is a basis of that one-dimensional span.",
        "repair": "Write the dependence equation explicitly. Different-looking coordinate lists can still describe the same direction."
      },
      {
        "question": "How much overlap is counted twice when we add spaces?",
        "text": "The sum U+V consists of vectors u+v, while U∩V consists of vectors belonging to both spaces. In finite dimensions, dim(U+V)=dim U+dim V−dim(U∩V): the shared directions were counted twice. The scalar field matters too. Complex numbers form a two-dimensional space over the reals with basis{1,i}, but a one-dimensional space over the complex numbers with basis{1}.",
        "worked": "Let U=span{e₁,e₂} and V=span{e₂,e₃} in R³. Their intersection is span{e₂}, and their sum is R³. The dimension count is2+2−1=3.",
        "tryit": "Can a set of two real vectors span a three-dimensional real vector space?",
        "check": "No. The dimension of their span is at most2, whether or not they are independent.",
        "repair": "For an intersection, impose both sets of equations; for a sum, combine the spanning lists and remove redundancy."
      }
    ],
    "questions": [
      {
        "prompt": "In R² test each set for being a subspace: x+y=0; x+y=1; xy=0. Give a proof or a specific failure.",
        "solution": "First is span{(1,−1)}, hence a subspace. Second excludes zero. Third is the union of the axes and fails addition: (1,0),(0,1) belong but their sum does not.",
        "skill": "subspace-test"
      },
      {
        "prompt": "For v₁=(1,0,1),v₂=(0,1,1),v₃=(1,1,2), find a basis of their span and its dimension. Extend that basis to R³.",
        "solution": "v₃=v₁+v₂, while v₁,v₂ are independent. Their span is the plane z=x+y, dimension2. Add e₃=(0,0,1), which is outside the plane, to obtain a basis of R³.",
        "skill": "basis-extraction"
      },
      {
        "prompt": "U=span{(1,0,0),(0,1,0)}, V=span{(1,0,0),(0,1,1)}. Find bases for U∩V and U+V and verify the dimension formula.",
        "solution": "U has z=0; V consists(a,b,b), so their intersection forces b=0 and is span{e₁}. Their sum contains e₁,e₂,(0,1,1), hence R³; a standard basis is valid. Dimensions2+2−1=3.",
        "skill": "subspace-sum-intersection"
      },
      {
        "prompt": "In the real polynomial space of degree at most2, find a basis for W={p:p(1)=0}. Is {p:p(1)=1} also a subspace?",
        "solution": "Write p=a+bt+ct² and impose a+b+c=0. Then p=b(t−1)+c(t²−1); basis{t−1,t²−1}, dimension2. The set p(1)=1 excludes the zero polynomial and is not a subspace.",
        "skill": "polynomial-spaces"
      },
      {
        "prompt": "Give a real basis and dimension of all real symmetric2×2 matrices. Separately give the dimension and a basis of C considered as a real vector space, then as a complex one.",
        "solution": "A symmetric matrix is[a,b;b,c], with basis[1,0;0,0],[0,1;1,0],[0,0;0,1], dimension3. C overR has basis{1,i}, dimension2; C overC has basis{1}, dimension1. State the field.",
        "skill": "abstract-bases"
      }
    ]
  },
  {
    "title": "Rank, nullity and the four fundamental subspaces",
    "goal": "Connect pivots to the image, erased directions and solvability; use rank bounds with correct matrix sizes.",
    "families": [
      "Column, row, null and left-null spaces",
      "Rank–nullity for rectangular matrices",
      "Consistency and free dimensions",
      "Rank inequalities",
      "Parameter-dependent rank"
    ],
    "recall": "Without notes, explain how a basis is extracted from pivot columns and how free variables describe a null space.",
    "cycles": [
      {
        "question": "What can a matrix produce, and which input directions disappear?",
        "text": "For an m×n matrix A, the map x↦Ax takes Rⁿ to Rᵐ. The column space is its image. The null space contains the inputs sent to zero. Rank counts independent image directions; nullity counts independent erased input directions. Rank+nullity=n. Rows live in Rⁿ, columns in Rᵐ. The left null space is null(Aᵀ), in Rᵐ, and has dimension m−rank.",
        "worked": "For A=[1,1,0;0,0,1], columns1 and3 are independent, so rank2. Solving Ax=0 gives x₁=−x₂,x₃=0, so nullity1. The count2+1=3 uses input dimension3, not output dimension2.",
        "tryit": "If a4×6 matrix has rank3, what are its nullity and left nullity?",
        "check": "Nullity6−3=3; left nullity4−3=1. Row and column ranks are both3.",
        "repair": "Write the input and output dimensions next to A before applying a dimension formula."
      },
      {
        "question": "When does a target vector lie within reach?",
        "text": "Ax=b is consistent exactly when b belongs to the column space of A. Equivalently, rank(A)=rank([A|b]). Once one solution exists, all other solutions differ by null-space vectors. Therefore a consistent system has a unique solution exactly when nullity is zero. For a rectangular matrix, surjectivity and injectivity are different conditions: full row rank reaches every output; full column rank loses no input direction.",
        "worked": "A=[1;2] maps one input x to(x,2x). It reaches b=(3,6) with unique x=3, but cannot reach(3,7). It is injective but not onto R².",
        "tryit": "Can a3×5 matrix give a unique solution to a consistent Ax=b?",
        "check": "No: rank≤3, so nullity≥2. Every consistent target has infinitely many solutions.",
        "repair": "Check consistency first; a count of free variables alone does not tell whether any solution exists."
      },
      {
        "question": "What can rank inequalities tell us without determining an exact rank?",
        "text": "For A of size m×n and B of size n×p, rank(AB)≤min(rank A,rank B) and rank(AB)≥rank A+rank B−n. The shared dimension n controls the lower bound. Rank(A+B)≤rank A+rank B for matrices of the same size, but cancellation can make the sum much smaller. Inequalities bound possibilities; they are not equalities unless additional information forces them. The lower bound has a useful meaning: B produces a subspace of dimension rank B in Rⁿ; A can kill at most its n−rank A null-space directions, leaving at least rank B−(n−rank A) image directions.",
        "worked": "If A is2×3 of rank2 and B is3×2 of rank2, AB can have rank1 or2. An invertible square factor preserves rank, but neither rectangular factor here is invertible as a square matrix.",
        "tryit": "Give two matrices of rank2 whose sum has rank0.",
        "check": "I₂ and−I₂ each have rank2 and sum to zero.",
        "repair": "Name the dimensions of both factors and identify the shared one before using a product bound."
      }
    ],
    "questions": [
      {
        "prompt": "A=[1,2,1;2,4,2]. Find bases for column space, row space, null space and left null space. State their ambient spaces and dimensions.",
        "solution": "Column space span{(1,2)} inR²; row space span{(1,2,1)} inR³; null space span{(−2,1,0),(−1,0,1)} inR³; left null space span{(−2,1)} inR². Dimensions1,1,2,1; rank1, nullity2.",
        "skill": "fundamental-subspaces"
      },
      {
        "prompt": "A is2×3 with rank2; B is3×2 with rank2. Bound rank(AB). Construct one example attaining each allowed rank.",
        "solution": "Bounds1≤rank(AB)≤2. Use A=[1,0,0;0,1,0]. With B=[1,0;0,1;0,0], AB=I₂ has rank2. With B=[1,0;0,0;0,1], both B columns are independent but AB=[1,0;0,0] has rank1.",
        "skill": "rank-inequalities"
      },
      {
        "prompt": "A is3×3 of rank2. Describe solutions to Ax=0; then describe Ax=b when b is in the column space and when it is not.",
        "solution": "Homogeneous null space has dimension1. If b is in the column space, solutions form x₀+null(A), a one-parameter affine line. If b lies outside the column space, no solution. A zero determinant alone does not distinguish those last two cases.",
        "skill": "rank-consistency"
      },
      {
        "prompt": "Find rank and nullity of diag(1,a,a−1) for every real a. Identify a basis for the null space in each exceptional case.",
        "solution": "If a≠0,1, rank3/nullity0. At a=0, diag(1,0,−1) has rank2, nullity1, null space span{e₂}. At a=1, diag(1,1,0) has rank2, null space span{e₃}. It never has rank1.",
        "skill": "rank-parameters"
      },
      {
        "prompt": "Assess “rank(A+B)=rank A+rank B” and “rank(AB)=min(rank A,rank B).” Give a counterexample to each equality and state the corresponding upper bound.",
        "solution": "Both false generally. I₂+(−I₂)=0 refutes the first. A=diag(1,0),B=diag(0,1) each have rank1 but AB=0 refutes the second. Upper bounds are rank(A+B)≤rank A+rank B and rank(AB)≤min ranks.",
        "skill": "rank-counterexamples"
      }
    ]
  },
  {
    "title": "Matrix operations, determinants, inverses and blocks",
    "goal": "Use structure to compute and test identities without treating matrices as commuting numbers.",
    "families": [
      "Matrix-product dimensions and order",
      "Determinants under row operations",
      "Adjugate, inverse and Cramer’s rule",
      "Triangular and block matrices",
      "Counterexamples to false identities"
    ],
    "recall": "State when AB is defined and why invertibility of a square matrix connects rank, determinant and unique solvability.",
    "cycles": [
      {
        "question": "Which scalar rules survive for matrices?",
        "text": "An m×n matrix times an n×p matrix gives an m×p matrix. Its ij entry is row i dotted with column j. In general AB≠BA. Transpose reverses the order: (AB)ᵀ=BᵀAᵀ. For invertible square factors, (AB)⁻¹=B⁻¹A⁻¹ because undoing a two-step transformation requires undoing the last step first.",
        "worked": "A=[1,1;0,1] and B=[1,0;0,2] give AB=[1,2;0,2] but BA=[1,1;0,2]. The products have the same shape, yet differ. A shape check is necessary, not sufficient to justify an identity.",
        "tryit": "If A is2×3 and B is3×4, what are the sizes of AB and BᵀAᵀ?",
        "check": "AB is2×4; BᵀAᵀ is4×2, the transpose of AB.",
        "repair": "Write a dimension beside every factor, then test one entry instead of manipulating the symbols as scalars."
      },
      {
        "question": "How does elimination change a determinant?",
        "text": "Swapping two rows changes the determinant sign. Multiplying a row by c multiplies the determinant by c. Adding a multiple of another row leaves it unchanged. A triangular determinant is the product of its diagonal entries. For square matrices, det(AB)=det A·det B and det(A⁻¹)=1/det A when A is invertible. The classical adjugate is the transpose of the cofactor matrix, not the ordinary transpose: A·adj(A)=det(A)I.",
        "worked": "For A=[2,1;1,1], det A=1 and adj(A)=[1,−1;−1,2], which is also A⁻¹. To solve Ax=(3,2), multiplication gives x=(1,1). Cramer’s rule reaches the same values by replacing one coefficient column with b and dividing each determinant by det A.",
        "tryit": "Can Cramer’s unique-solution formula be used when det A=0?",
        "check": "No. Its denominator is zero. Return to elimination to distinguish inconsistency from free solutions.",
        "repair": "Record the determinant multiplier beside each row operation; do not silently apply a determinant-preserving rule to a row scaling."
      },
      {
        "question": "What does block structure let us do safely?",
        "text": "A partitioned matrix groups entries into compatible rectangular blocks. Block multiplication follows the same row-by-column pattern, but each block product must have compatible sizes and order matters. A block upper-triangular matrix [A,B;0,D] with square diagonal blocks has determinant det A·det D. If both are invertible, its inverse has diagonal blocks A⁻¹,D⁻¹ and upper-right block −A⁻¹BD⁻¹. A general block determinant is not obtained by pretending blocks commute.",
        "worked": "For M=[1,0,1;0,2,2;0,0,3], write the upper-left block as diag(1,2), B=(1,2), D=(3). Then −A⁻¹BD⁻¹=(−1/3,−1/3). This determines the upper-right entries of M⁻¹.",
        "tryit": "What is det M in that example?",
        "check": "1×2×3=6, either by triangular structure or the product of diagonal-block determinants.",
        "repair": "Draw block boundaries, then verify the proposed inverse by multiplying one off-diagonal block."
      }
    ],
    "questions": [
      {
        "prompt": "T=[1,2,0;0,3,1;0,0,2]. Find det T. Starting from T, swap rows1,2, multiply row3 by4, then add twice row1 to row2. Find the resulting determinant without multiplying out the new matrix.",
        "solution": "det T=1·3·2=6. Swap gives−6, scaling gives−24, row addition preserves−24. Track the operations in order.",
        "skill": "determinant-operations"
      },
      {
        "prompt": "For square n×n A and B, state det(Aᵀ),det(AB),det(cA), and det(A⁻¹) when the last exists. If det A=−2 and n=3, compute det(3A) and det(A²).",
        "solution": "det(Aᵀ)=det A; det(AB)=det A det B; det(cA)=cⁿdet A; det(A⁻¹)=1/det A. For n3, det(3A)=27(−2)=−54; det(A²)=4. Scaling the whole matrix scales all n rows.",
        "skill": "determinant-identities"
      },
      {
        "prompt": "For A=[3,1;2,1], find adj(A) and A⁻¹. Solve Ax=(4,3) both by the inverse and by Cramer’s rule.",
        "solution": "det A=1; adj=A⁻¹=[1,−1;−2,3]. Inverse gives(1,1). Cramer numerators det[4,1;3,1]=1 and det[3,4;2,3]=1, so both coordinates1.",
        "skill": "inverse-adjugate-cramer"
      },
      {
        "prompt": "M=[2,0,2;0,3,3;0,0,4]. Compute its inverse using compatible blocks or back substitution. Verify one off-diagonal entry of MM⁻¹.",
        "solution": "M⁻¹=[1/2,0,−1/4;0,1/3,−1/4;0,0,1/4]. For example(1,3) of MM⁻¹ is−1/2+1/2=0; (2,3) is−3/4+3/4=0.",
        "skill": "block-matrices"
      },
      {
        "prompt": "Let A=[1,1;0,1], B=diag(2,3). Compute AB and BA. Which of A⁻¹B⁻¹ or B⁻¹A⁻¹ is guaranteed to equal(AB)⁻¹, and why?",
        "solution": "AB=[2,3;0,3], BA=[2,2;0,3], so they differ. (AB)⁻¹=B⁻¹A⁻¹ since (AB)(B⁻¹A⁻¹)=I. The alternative is not generally valid.",
        "skill": "matrix-order"
      }
    ]
  },
  {
    "title": "Linear maps and coordinate representations",
    "goal": "Construct a transformation from basis images and distinguish an arrow from its coordinate description.",
    "families": [
      "Testing linearity",
      "Kernel, image, injectivity and surjectivity",
      "Matrix from action on a basis",
      "Coordinates and change of basis",
      "Composition and similar representations"
    ],
    "recall": "Explain what the columns of a matrix represent when a linear map is described in standard coordinates.",
    "cycles": [
      {
        "question": "How do basis images determine an entire transformation?",
        "text": "A linear map preserves addition and scalar multiplication. If v=a₁b₁+⋯+aₙbₙ, then T(v)=a₁T(b₁)+⋯+aₙT(bₙ). Therefore its action on a basis determines it everywhere. A formula that adds a fixed nonzero vector is affine, not linear, because T(0)≠0. Passing the zero test is necessary but not sufficient: a nonlinear square can still send zero to zero.",
        "worked": "If T(e₁)=(1,2) and T(e₂)=(3,0), then T(x,y)=x(1,2)+y(3,0)=(x+3y,2x). The matrix places those images in columns: [1,3;2,0].",
        "tryit": "What is T(2,−1) for the worked map?",
        "check": "2(1,2)−(3,0)=(−1,4).",
        "repair": "Write the input as a combination of basis vectors before trying to guess entries."
      },
      {
        "question": "How can one arrow have two different coordinate pairs?",
        "text": "Choose a basis B=(b₁,b₂), and let P have those basis vectors as columns in standard coordinates. The B-coordinate pair (a,b) means the instructions ab₁+bb₂. Thus v=P[v]ᵦ, and [v]ᵦ=P⁻¹v. P assembles a vector from coefficients; its inverse recovers the coefficients. This translation need not move the physical vector at all.",
        "worked": "For b₁=(1,1),b₂=(1,−1), P=[1,1;1,−1]. The standard vector(3,1)=2b₁+b₂ has B-coordinates(2,1). Solving x=a+b,y=a−b gives P⁻¹=½[1,1;1,−1].",
        "tryit": "Find the B-coordinates of(2,0).",
        "check": "They are(1,1), because b₁+b₂=(2,0). Distinguish the coordinate instructions(1,1) from the standard arrow(1,1).",
        "repair": "Solve the two scalar assembly equations before using an inverse formula."
      },
      {
        "question": "Which coordinates enter and leave the matrix of a map?",
        "text": "If A is a map’s standard-coordinate matrix, then P⁻¹AP describes the same map in basis B for both input and output. Read right to left: P assembles the input, A transforms it, P⁻¹ recovers the output coefficients. With different domain and codomain bases, use Q⁻¹AP. Compositions follow the same order: if S uses B and T uses A in compatible coordinates, T∘S uses AB.",
        "worked": "Let A=diag(2,1), P as above. AP has columns(2,1),(2,−1). Multiplying on the left by P⁻¹ gives[3/2,1/2;1/2,3/2]. Even a diagonal standard matrix can mix coordinates in a different basis.",
        "tryit": "If S:R²→R³ and T:R³→R², what size has the matrix of T∘S?",
        "check": "The result maps R² to R² and is2×2: multiply T’s2×3 matrix by S’s3×2 matrix.",
        "repair": "Label the coordinate system of each intermediate vector before choosing a multiplication order."
      }
    ],
    "questions": [
      {
        "prompt": "A linear map T:R²→R² satisfies T(1,0)=(2,1),T(0,1)=(−1,3). Find its matrix and T(2,−1).",
        "solution": "Columns are the two images, giving[2,−1;1,3]. T(2,−1)=2(2,1)−(−1,3)=(5,−1).",
        "skill": "linear-map-construction"
      },
      {
        "prompt": "On real polynomials of degree≤2, T(p)=(p(0),p(1)). Use domain basis(1,t,t²) and the standard output basis. Find the matrix, kernel and image. Is T injective? Surjective ontoR²?",
        "solution": "Matrix[1,0,0;1,1,1]. Kernel p(0)=p(1)=0 gives p=b(t−t²), dimension1. Output arbitrary(a,d) is attained by p=a+(d−a)t, so imageR². Not injective; surjective.",
        "skill": "maps-kernel-image"
      },
      {
        "prompt": "B=((1,1),(1,−1)). Find P,P⁻¹ and the B-coordinates of standard vector(4,2). Translate back to verify.",
        "solution": "P=[1,1;1,−1], P⁻¹=½[1,1;1,−1]. Coordinates(3,1); P(3,1)=(4,2).",
        "skill": "basis-coordinates"
      },
      {
        "prompt": "For A=diag(3,1), find its matrix in basis B from Q3. Separately decide whether F(x,y)=(x+y,1) and G(x,y)=(x²,y) are linear, using explicit failures.",
        "solution": "P⁻¹AP=[2,1;1,2]. F(0,0)=(0,1), so fails zero. G(2,0)=(4,0) differs from2G(1,0)=(2,0), so fails homogeneity. G passing zero is not sufficient.",
        "skill": "change-of-basis-linearity"
      },
      {
        "prompt": "S:R²→R³ has matrix B; T:R³→R² has matrix A. Give the matrices and sizes of T∘S and S∘T. Then explain why changing coordinates is not itself the application of T to an arrow.",
        "solution": "T∘S=AB,2×2; S∘T=BA,3×3. A coordinate change gives different coefficients for the same arrow, whereas applying T changes the mathematical vector according to the map. A numerical matrix can play either role, so its input/output meaning must be stated.",
        "skill": "composition-representation"
      }
    ]
  },
  {
    "title": "Orthogonality, projections and least squares",
    "goal": "Construct orthogonal coordinates, nearest vectors and best-fit solutions, checking residuals rather than trusting a formula.",
    "families": [
      "Inner products and orthogonal complements",
      "Gram–Schmidt and orthonormal bases",
      "Line and subspace projections",
      "Orthogonal versus idempotent matrices",
      "Least-squares equations and residual checks"
    ],
    "recall": "Explain the dot product as a signed component measurement. State when a transpose is also an inverse.",
    "cycles": [
      {
        "question": "How do we separate a vector into a direction and a perpendicular remainder?",
        "text": "For a nonzero real direction a, the projection of b onto its line is a(aᵀb)/(aᵀa). The denominator accounts for a not being a unit vector. Subtracting the projection leaves a residual orthogonal to a. For an orthonormal basis matrix Q, QQᵀ projects onto its column space. An orthogonal square matrix instead satisfies QᵀQ=I and preserves lengths; an orthogonal projection can discard length. The orthogonal complement U⊥ is the set of vectors perpendicular to every vector in U. If the columns of a matrix B span U, solve Bᵀz=0 to find U⊥; a basis check is enough because the dot product is linear.",
        "worked": "For a=(1,1),b=(3,1), the coefficient is4/2=2. The projection is(2,2) and residual(1,−1), whose dot product with a is zero. The projection matrix is½[1,1;1,1], symmetric and idempotent: Pᵀ=P and P²=P.",
        "tryit": "If a is replaced by2a, does the projected vector change?",
        "check": "No. The line is the same; numerator and denominator scale so the resulting projected vector is unchanged.",
        "repair": "Check aᵀresidual=0 before attempting more matrix multiplication."
      },
      {
        "question": "How can we build perpendicular axes from independent vectors?",
        "text": "Gram–Schmidt keeps the first direction, subtracts its component from the next vector, and normalizes the remaining nonzero direction. With more vectors, subtract all earlier orthonormal components. If the remainder is zero, the proposed vector was already in the previous span; do not divide by its zero length.",
        "worked": "From v₁=(1,0),v₂=(1,2), take q₁=(1,0). Subtract(q₁ᵀv₂)q₁=(1,0) from v₂, obtaining(0,2), then normalize to q₂=(0,1). The directions changed but the span did not.",
        "tryit": "Why does Gram–Schmidt fail to produce a second unit vector from(1,0),(2,0)?",
        "check": "The second remainder is zero because the vectors are dependent. There is no second independent direction to normalize.",
        "repair": "Perform subtraction before normalization and check the remainder’s dot products."
      },
      {
        "question": "What if the equations cannot be solved exactly?",
        "text": "Least squares chooses x minimizing the squared length of b−Ax. At a minimizer, the residual is orthogonal to every column of A, giving AᵀAx=Aᵀb, the normal equations. If the columns are independent, AᵀA is invertible and the minimizer is unique. If not, a minimizer still exists but may not be unique; the inverse formula is unavailable. Later SVD provides a minimum-norm choice.",
        "worked": "Fit a constant x to observations1,2,6. A=(1,1,1)ᵀ; the normal equation3x=9 gives x=3. Residual(−2,−1,3) sums to zero and is therefore perpendicular to the column of A.",
        "tryit": "Fit a constant to1,3,5. What condition should the residual satisfy?",
        "check": "x=3; residual(−2,0,2) has zero sum. The fitted vector is the projection of b onto span{(1,1,1)}.",
        "repair": "Write the design matrix and its column space before solving the normal equations."
      }
    ],
    "questions": [
      {
        "prompt": "Project b=(3,1) onto span{a=(1,2)}. Find the projection matrix, projected vector and residual, and verify orthogonality.",
        "solution": "aᵀa=5,aᵀb=5. P=1/5[1,2;2,4]; Pb=(1,2), residual(2,−1), dot with a is2−2=0.",
        "skill": "orthogonal-projection"
      },
      {
        "prompt": "Apply Gram–Schmidt to v₁=(1,1,0),v₂=(1,0,1), in that order. Give an orthonormal basis for their span and check the dot product. Also find a basis for the orthogonal complement of their span.",
        "solution": "q₁=(1,1,0)/√2. Subtract½(1,1,0) from v₂, obtaining(½,−½,1). Normalize: q₂=(1,−1,2)/√6. Dot product0; both norms1. The complement is span{(1,−1,−1)}: its dot product with each original spanning vector is zero and the complement has dimension1.",
        "skill": "gram-schmidt"
      },
      {
        "prompt": "A=[1,0;1,1;1,2], b=(1,2,2). Find the least-squares coefficient vector using normal equations, then check Aᵀ(b−Ax)=0.",
        "solution": "AᵀA=[3,3;3,5],Aᵀb=(5,6). Solve x=(7/6,1/2). Fitted values(7/6,5/3,13/6); residual(−1/6,1/3,−1/6). Its sum and time-weighted sum0·(−1/6)+1/3+2·(−1/6) are both0.",
        "skill": "least-squares"
      },
      {
        "prompt": "Q=[0,1;1,0]. Is it orthogonal? Find inverse, determinant and its effect on the length of(x,y). Is it an orthogonal projection?",
        "solution": "QᵀQ=I, inverseQᵀ=Q, det−1. It swaps coordinates and preserves x²+y². It is not a projection because Q²=I≠Q. An orthogonal matrix need not be a projection matrix.",
        "skill": "orthogonal-matrices"
      },
      {
        "prompt": "P=diag(1,0), R=[1,1;0,0]. Test idempotence and symmetry for each. Which is an orthogonal projection in the standard inner product?",
        "solution": "P²=P andPᵀ=P, so orthogonal projection onto the horizontal axis. R²=R but Rᵀ≠R, so it is an oblique projection, not an orthogonal one. Idempotence alone is insufficient.",
        "skill": "projection-vs-idempotence"
      }
    ]
  },
  {
    "title": "Eigenvalues, eigenspaces and multiplicity",
    "goal": "Find preserved directions, handle repeated roots and deduce spectral information from structure.",
    "families": [
      "Characteristic polynomial and eigenspaces",
      "Algebraic versus geometric multiplicity",
      "Trace, determinant and triangular matrices",
      "Eigenvalues of powers, inverses and shifts",
      "Zero and complex eigenvalues"
    ],
    "recall": "Explain Av=λv with v nonzero. Connect a zero eigenvalue to the null space.",
    "cycles": [
      {
        "question": "Why do we solve a determinant equation first and a system second?",
        "text": "An eigenvector is a nonzero vector v with Av=λv. Subtracting gives(A−λI)v=0. A nonzero solution exists when det(A−λI)=0. The roots give candidate eigenvalues; solving the corresponding homogeneous systems gives eigenspaces. The zero vector belongs to each eigenspace as a subspace but is never itself an eigenvector.",
        "worked": "For A=[2,1;1,2], det(A−λI)=(2−λ)²−1, giving1 and3. At3, the equations give x=y; at1, x=−y. The eigenvector lines are span{(1,1)} and span{(1,−1)}.",
        "tryit": "For diag(4,0), identify the eigenspaces for4 and0.",
        "check": "They are span{e₁} and span{e₂}. Nonzero vectors in the kernel are eigenvectors for0.",
        "repair": "After finding a root, substitute it back into A−λI; do not assume every vector has that eigenvalue."
      },
      {
        "question": "Why can a double root give only one direction?",
        "text": "Algebraic multiplicity counts a root’s repetitions in the characteristic polynomial. Geometric multiplicity is the dimension of its eigenspace. The latter is at least1 and at most the former. Repetition does not by itself determine the eigenspace size. For a real matrix, complex roots occur in conjugate pairs; a real rotation through90° has no real eigenvector directions, though its complex eigenvalues are i and−i.",
        "worked": "A=[2,1;0,2] has characteristic polynomial(λ−2)², but solving(A−2I)v=0 forces y=0. Its eigenspace has dimension1. By contrast2I has the same repeated eigenvalue and a two-dimensional eigenspace.",
        "tryit": "Can a real2×2 matrix with two distinct real eigenvalues have dependent eigenvectors for those two eigenvalues?",
        "check": "No. Eigenvectors belonging to distinct eigenvalues are independent.",
        "repair": "Compute the nullity of A−λI rather than using the root count as a substitute."
      },
      {
        "question": "What can we know without solving another characteristic polynomial?",
        "text": "The sum of eigenvalues with algebraic multiplicity is the trace; their product is the determinant. A triangular matrix’s eigenvalues are its diagonal entries. If Av=λv, then Aᵏv=λᵏv, (aA+bI)v=(aλ+b)v, and for invertible A, A⁻¹v=λ⁻¹v. These statements apply to polynomial expressions in the same A; the eigenvalues of a sum of unrelated matrices cannot generally be added pairwise.",
        "worked": "An upper-triangular matrix with diagonal1,2,5 has trace8 and determinant10. Its square has eigenvalues1,4,25; its inverse has eigenvalues1,1/2,1/5. Off-diagonal entries need not be zero for these conclusions.",
        "tryit": "If A has an eigenvalue0, can we use the inverse-eigenvalue formula?",
        "check": "No. A square matrix with eigenvalue0 is singular and has no inverse.",
        "repair": "Check that an expression involves the same matrix and that any required inverse exists."
      }
    ],
    "questions": [
      {
        "prompt": "Find eigenvalues and eigenspaces of A=[3,1;1,3]. Verify one nonzero vector from each eigenspace by multiplication.",
        "solution": "Eigenvalues4,2; E₄=span{(1,1)}, E₂=span{(1,−1)}. A(1,1)=(4,4), A(1,−1)=(2,−2).",
        "skill": "eigenvalue-computation"
      },
      {
        "prompt": "Compare J=[3,2;0,3] and K=3I₂. Find algebraic and geometric multiplicities of every eigenvalue. Why do identical eigenvalue lists not settle their geometric behavior?",
        "solution": "Both have eigenvalue3 of algebraic multiplicity2. For J the eigenspace is span{e₁}, geometric multiplicity1. For K it isR², geometric multiplicity2. The eigenvalue list does not give eigenspace dimensions.",
        "skill": "eigenvalue-multiplicity"
      },
      {
        "prompt": "T=[1,4,0;0,2,5;0,0,3]. Without expanding a cubic, find its eigenvalues, trace,determinant, and eigenvalues of3T−I,T²,T⁻¹.",
        "solution": "T eigenvalues1,2,3; trace6,det6. For3T−I:2,5,8. T²:1,4,9. Inverse:1,1/2,1/3. The inverse exists because diagonal entries are nonzero.",
        "skill": "spectral-identities"
      },
      {
        "prompt": "R=[0,−1;1,0]. Find its characteristic polynomial, real eigenvector directions and complex eigenvalues. Explain the real conclusion geometrically.",
        "solution": "Characteristic polynomial λ²+1. No real roots or real nonzero eigenvectors. Complex roots±i. Geometrically every nonzero real vector rotates90°, so cannot remain on its original line.",
        "skill": "complex-spectrum"
      },
      {
        "prompt": "For a square3×3 matrix A, prove that0 is an eigenvalue exactly when nullity is positive. If rank A=2, what is the dimension of its zero eigenspace? Does that dimension alone give the algebraic multiplicity?",
        "solution": "Av=0 for nonzero v is exactly a nontrivial kernel. Rank–nullity gives nullity1, so dim E₀=1. Algebraic multiplicity may exceed geometric multiplicity; the dimension alone does not determine it.",
        "skill": "zero-eigenvalue-rank"
      }
    ]
  },
  {
    "title": "Diagonalization, powers and matrix polynomials",
    "goal": "Use an eigenvector basis and Cayley–Hamilton correctly, including special matrices and failure cases.",
    "families": [
      "Constructing and verifying diagonalizations",
      "Failure with a missing eigenvector basis",
      "Matrix powers and recurrences",
      "Cayley–Hamilton and inverses",
      "Idempotent, nilpotent and involutory matrices"
    ],
    "recall": "Recover the difference between an eigenvalue’s algebraic and geometric multiplicity. Explain why a coordinate-basis matrix must be invertible.",
    "cycles": [
      {
        "question": "When can all vector components be transformed separately?",
        "text": "If an n×n real matrix has n independent real eigenvectors, put them in columns of P and their corresponding eigenvalues in D. Then AP=PD, so A=PDP⁻¹ and D=P⁻¹AP. The inverse changes standard coordinates into eigenbasis coefficients; D scales each coefficient; P assembles the result. The eigenvalues must follow the same column order as P. Distinct real eigenvalues guarantee independence, but a repeated root does not automatically forbid diagonalization.",
        "worked": "B=[2,1;0,3] has eigenvectors(1,0) for2 and(1,1) for3. P=[1,1;0,1], D=diag(2,3), P⁻¹=[1,−1;0,1]. Multiplying PDP⁻¹ recovers B.",
        "tryit": "Is2I₂ diagonalizable even though it has a repeated eigenvalue?",
        "check": "Yes. Every nonzero vector is an eigenvector, and any basis supplies two independent ones.",
        "repair": "Check AP=PD column by column and check det P≠0 before forming P⁻¹."
      },
      {
        "question": "How can a characteristic polynomial simplify an inverse?",
        "text": "Cayley–Hamilton says a square matrix satisfies its characteristic polynomial. Use the monic form χ(t)=det(tI−A), replace t by A and scalar constants by multiples of I. This can reduce high powers to lower ones. If the constant coefficient is nonzero, the matrix is invertible and the identity can be rearranged to express A⁻¹. It is not a license to divide by a singular matrix.",
        "worked": "For A=[1,1;0,2], χ(t)=t²−3t+2. Thus A²−3A+2I=0 and A²=3A−2I. Multiplying the identity by A⁻¹ gives A⁻¹=(3I−A)/2. The eigenvalues1 and2 also confirm invertibility.",
        "tryit": "Use A²=3A−2I to express A³ using only A and I.",
        "check": "A³=3A²−2A=3(3A−2I)−2A=7A−6I.",
        "repair": "Write I explicitly for the constant term and reduce one power at a time."
      },
      {
        "question": "Which special equations restrict the possible eigenvalues?",
        "text": "If P²=P, then an eigenvalue satisfies λ²=λ and is0 or1. It is diagonalizable: every v splits as Pv+(v−Pv), with Pv in the eigenvalue1 space and v−Pv in the eigenvalue0 space; these spaces intersect only at zero, so their bases combine to a basis of the whole space. If Nᵏ=0, N is nilpotent and all eigenvalues are0; a diagonalizable nilpotent matrix must be zero. If F²=I overR, its eigenvalues lie in{1,−1} and it is diagonalizable. None of these conditions alone says the matrix is symmetric.",
        "worked": "The nonzero N=[0,1;0,0] has N²=0 but only one eigenvector direction, so it is not diagonalizable. The matrix[1,1;0,0] is idempotent and diagonalizable, but its eigenvectors need not be perpendicular.",
        "tryit": "Can diag(1,0) be diagonalizable but noninvertible?",
        "check": "Yes. It is already diagonal and has a zero eigenvalue. Diagonalizability and invertibility are different properties.",
        "repair": "Apply the matrix equation to an eigenvector to derive the scalar equation, then separately consider the number of independent eigenvectors."
      }
    ],
    "questions": [
      {
        "prompt": "Diagonalize B=[2,2;0,4]. Derive a formula for Bⁿ for positive integers n and use it to find B³(1,2).",
        "solution": "P=[1,1;0,1],D=diag(2,4),P⁻¹=[1,−1;0,1]. Bⁿ=[2ⁿ,4ⁿ−2ⁿ;0,4ⁿ]. At n3 this is[8,56;0,64], giving(120,128).",
        "skill": "diagonalization-powers"
      },
      {
        "prompt": "A=[1,1;0,3]. Use Cayley–Hamilton to find A⁻¹ and reduce A⁴ to αA+βI. Verify the reduced expression at the matrix level.",
        "solution": "χ(t)=t²−4t+3. A⁻¹=(4I−A)/3=[1,−1/3;0,1/3]. A²=4A−3I; A³=13A−12I; A⁴=40A−39I=[1,40;0,81].",
        "skill": "cayley-hamilton"
      },
      {
        "prompt": "Classify whether each is diagonalizable overR and justify: 2I₂; [1,1;0,1]; [0,1;0,0]; diag(1,0).",
        "solution": "2I: yes, any basis. Shear[1,1;0,1]: no, only one eigenvector direction. Nonzero nilpotent[0,1;0,0]: no, diagonalizable with all eigenvalues0 would be zero. diag(1,0): yes, already diagonal though singular.",
        "skill": "diagonalization-failure"
      },
      {
        "prompt": "For a real idempotent P of size n, what eigenvalues are possible? Explain why it is diagonalizable and why trace(P)=rank(P). If a real F satisfies F²=I, is it necessarily orthogonal?",
        "solution": "Idempotent eigenvalues0,1; decomposition Rⁿ=im P⊕ker P gives an eigenbasis, so diagonalizable. Rank equals count of1 eigenvalues, which is trace. F²=I does not imply FᵀF=I: F=[1,1;0,−1] squares toI but its columns are not orthonormal.",
        "skill": "special-matrix-polynomials"
      },
      {
        "prompt": "Two real matrices have the same eigenvalues including multiplicity. Must they be similar? Give a counterexample. State what similarity does preserve.",
        "solution": "No: 2I₂ and[2,1;0,2] have the same eigenvalue list but zero versus nonzero rank of A−2I, so cannot be similar; their eigenspace dimensions differ. Similarity preserves characteristic polynomial,trace,determinant,rank and eigenvalue multiplicities, but the eigenvalue list alone is insufficient.",
        "skill": "similarity-invariants"
      }
    ]
  },
  {
    "title": "Symmetric matrices, quadratic forms and definiteness",
    "goal": "Read a quadratic expression through its symmetric matrix and classify it with justified tests.",
    "families": [
      "Quadratic form to symmetric matrix",
      "Orthogonal diagonalization and spectral theorem",
      "Definite, semidefinite and indefinite forms",
      "Principal-minor tests and completion of squares",
      "Extrema on the unit sphere and complex counterparts"
    ],
    "recall": "Explain why orthonormal columns make an inverse equal to a transpose. Recall the distinction between eigenvalue multiplicity and an eigenbasis.",
    "cycles": [
      {
        "question": "Which matrix represents the cross term?",
        "text": "A real quadratic form is q(x)=xᵀSx with S symmetric. In two variables, ax²+2bxy+cy² corresponds to[a,b;b,c]: the cross term appears twice in the product. Real symmetric matrices have an orthonormal eigenbasis, so S=QDQᵀ. In coordinates z=Qᵀx, q becomes a sum of λᵢzᵢ². That makes the signs of the eigenvalues meaningful for every vector, not merely for a few test points.",
        "worked": "x²+2xy+3y² uses S=[1,1;1,3]. Completing squares gives(x+y)²+2y², strictly positive for every nonzero(x,y). The matrix is positive definite. The cross coefficient2 belongs as1 in each off-diagonal position.",
        "tryit": "Write the symmetric matrix of2x²−6xy+5y².",
        "check": "[2,−3;−3,5], because the two cross contributions add to−6xy.",
        "repair": "Expand xᵀSx once to check the factor2 in the cross coefficient."
      },
      {
        "question": "How can a form be nonnegative without being strictly positive?",
        "text": "Positive definite means q(x)>0 for all nonzero x; positive semidefinite permits zero. Negative versions reverse the signs. Indefinite means the form takes both positive and negative values. For a real symmetric matrix, these classifications follow the eigenvalue signs. Positive definiteness can also be checked by all leading principal minors being positive. For positive semidefiniteness, all principal minors must be nonnegative; checking only the leading ones is not sufficient.",
        "worked": "(x+y)² has matrix[1,1;1,1], eigenvalues2,0 and a zero direction(1,−1), so it is positive semidefinite, not definite. The form x²−y² is indefinite. Matrix diag(0,−1) has leading minors0,0 but gives q(0,1)=−1, illustrating the failed leading-minor-only PSD shortcut.",
        "tryit": "Classify−2x²−3y² and explain why its zero vector does not prevent definiteness.",
        "check": "Negative definite: it is strictly negative for every nonzero vector. The definition intentionally excludes zero.",
        "repair": "Check a zero direction and the eigenvalue signs; do not conclude strict positivity from nonnegative test values."
      },
      {
        "question": "Which directions maximize a quadratic form of fixed length?",
        "text": "For a real symmetric S and a unit vector x, write x in an orthonormal eigenbasis. Then xᵀSx=Σλᵢzᵢ² while Σzᵢ²=1. This is a weighted average of eigenvalues, so its minimum and maximum are the smallest and largest eigenvalues. In complex spaces, replace transpose by conjugate transpose: Hermitian means H*=H, and unitary means U*U=I. Hermitian eigenvalues are real; unitary matrices preserve complex inner products.",
        "worked": "For S=[2,1;1,2], eigenvalues are1 and3. On x²+y²=1, the form ranges from1 along(1,−1)/√2 to3 along(1,1)/√2. Reversing the vector gives the same quadratic value.",
        "tryit": "For U=diag(i,1), why is U*U=I but UᵀU is not I?",
        "check": "Conjugation changes i to−i, so (−i)i=1. Without conjugation, i²=−1. This is why the complex definition uses the conjugate transpose.",
        "repair": "Normalize the eigenvector when a unit-length constraint is stated."
      }
    ],
    "questions": [
      {
        "prompt": "For q=3x²+2xy+2y², give its symmetric matrix and classify definiteness by both leading minors and completion of squares.",
        "solution": "S=[3,1;1,2], leading minors3 and5 both positive, so PD. Also q=3(x+y/3)²+(5/3)y²>0 for every nonzero(x,y).",
        "skill": "quadratic-form-matrix"
      },
      {
        "prompt": "Classify(x+y)², x²−y² and−2x²−3y². Then explain why leading principal minors0,0 do not establish that diag(0,−1) is PSD.",
        "solution": "First PSD notPD (zero at(1,−1)); second indefinite (opposite signs on coordinate axes); third negative definite. diag(0,−1) has a non-leading principal minor−1 and q(0,1)=−1; PSD requires all principal minors nonnegative, not only leading ones.",
        "skill": "definiteness-tests"
      },
      {
        "prompt": "Find the minimum and maximum of3x²+2xy+3y² subject to x²+y²=1. Give attaining vectors and justify globally.",
        "solution": "Matrix[3,1;1,3] has eigenvalues2,4. Min2 at±(1,−1)/√2; max4 at±(1,1)/√2. In an orthonormal eigenbasis the value is2z₁²+4z₂² with z₁²+z₂²=1, proving the bounds for every point.",
        "skill": "quadratic-sphere-extrema"
      },
      {
        "prompt": "Orthogonally diagonalize S=[2,1;1,2]. Explain why the eigenvector matrix P=[1,1;1,−1] itself does not satisfy P⁻¹=Pᵀ.",
        "solution": "Take Q=(1/√2)[1,1;1,−1],D=diag(3,1); S=QDQᵀ. P has orthogonal but length√2 columns, so PᵀP=2I and P⁻¹=½Pᵀ, not Pᵀ. Normalization is essential.",
        "skill": "orthogonal-diagonalization"
      },
      {
        "prompt": "H=[2,i;−i,2], U=diag(i,1). Test whether H is Hermitian and U is unitary. Find eigenvalues of H and verify one eigenvector for each.",
        "solution": "H*=H; U*U=I. det(H−λI)=(2−λ)²−1 gives1,3. For3 take(i,1), whose image is(3i,3); for1 take(−i,1), whose image is(−i,1). H has real eigenvalues though entries are complex.",
        "skill": "hermitian-unitary"
      }
    ]
  },
  {
    "title": "LU, SVD and a mixed method-selection check",
    "goal": "Choose decompositions for solving, rank and approximation; finish with a mixed check rather than a list of labels.",
    "families": [
      "Elimination as LU and the need for pivoting",
      "SVD from AᵀA and left/right singular vectors",
      "Rank and null spaces from singular values",
      "Low-rank approximation and error",
      "Rank-deficient least squares and minimum norm"
    ],
    "recall": "Recall how elimination removes entries below a pivot, how AᵀA appears in least squares, and why it is positive semidefinite.",
    "cycles": [
      {
        "question": "How can we reuse elimination for several right-hand sides?",
        "text": "LU records elimination as A=LU, with L lower triangular and usually unit diagonal, and U upper triangular. Solve Ly=b by forward substitution, then Ux=y by back substitution. A zero pivot may require a row permutation even when A is invertible. With pivoting, write ΠA=LU, where Π is a permutation matrix. This Π is unrelated to the eigenvector matrix often called P in diagonalization.",
        "worked": "For A=[2,1;4,3], subtract2 times row1 from row2. U=[2,1;0,1] and L=[1,0;2,1]. Multiplying LU recovers A. For b=(3,7), forward substitution gives y=(3,1); back substitution gives x=(1,1).",
        "tryit": "Why does [0,1;1,1] need a row swap for standard elimination?",
        "check": "The first proposed pivot is zero. Swapping rows produces[1,1;0,1], although the original matrix has determinant−1 and is invertible.",
        "repair": "Write each elimination multiplier in L and check LU before solving."
      },
      {
        "question": "How do singular values work when eigenvalues do not fit the shape?",
        "text": "SVD applies to rectangular as well as square real matrices: A=UΣVᵀ, with U and V orthogonal in the full version and Σ rectangular diagonal with nonnegative entries. The right singular vectors are orthonormal eigenvectors of AᵀA. Nonzero singular values are square roots of its positive eigenvalues; for σ>0, u=Av/σ. The number of positive singular values is rank. Extra zero directions describe null spaces; do not divide by σ=0 to construct u.",
        "worked": "For A=[0,2;1,0], AᵀA=diag(1,4). In decreasing singular-value order, σ₁=2 with v₁=e₂,u₁=e₁; σ₂=1 with v₂=e₁,u₂=e₂. Thus U=I,Σ=diag(2,1),V=[0,1;1,0]. Their product gives A, even though A itself is not symmetric.",
        "tryit": "For a2×3 matrix, what are the sizes of full U,Σ,V?",
        "check": "U is2×2,Σ is2×3,V is3×3. Σ has min(2,3)=2 diagonal slots; rank counts how many are positive.",
        "repair": "Keep left vectors in the output space and right vectors in the input space."
      },
      {
        "question": "Which directions should we keep, and which equations can only be fitted?",
        "text": "The best rank-k approximation in Frobenius norm keeps the k largest singular values and their associated outer products. Its squared error is the sum of squares of discarded singular values. A pseudoinverse replaces each positive singular value by its reciprocal and leaves zero singular values at zero, with the rectangular shape transposed. It gives a minimum-norm least-squares solution even when an ordinary inverse does not exist. A fuller derivation can be continued if the review exposes a gap; this last day is deliberately a synthesis rather than a demand for speed.",
        "worked": "For diag(2,0) and b=(4,3), minimize(4−2x₁)²+3². Every x with x₁=2 is a minimizer; x₂ is free because it never affects Ax. The minimum-norm choice is(2,0), obtained with A⁺=diag(1/2,0). The residual remains(0,3).",
        "tryit": "If the singular values are5,2,1, what is the Frobenius error of a best rank1 approximation?",
        "check": "√(2²+1²)=√5. The squared error is5; distinguish the two quantities.",
        "repair": "List the retained and discarded singular values, then state whether the question asks error or squared error."
      }
    ],
    "questions": [
      {
        "prompt": "Find unit-lower-triangular L and upper-triangular U for A=[3,1;6,3], then solve Ax=(4,9). For M=[0,2;1,1], give a row permutation Π and LU of ΠM, explaining the need for pivoting.",
        "solution": "For A,L=[1,0;2,1],U=[3,1;0,1],solution(1,1). For M,Π=[0,1;1,0],ΠM=[1,1;0,2],so L=I,U=ΠM. A standard unit-lower LU without pivoting cannot produce a nonzero(2,1) entry while(1,1)=0 in this M.",
        "skill": "lu-pivoting"
      },
      {
        "prompt": "A=[3,0,0;0,0,0]. Give one full SVD, singular values,rank and bases for its right and left null spaces. State all factor shapes.",
        "solution": "U=I₂,V=I₃,Σ=A. Singular values3,0 (two slots); AᵀA has eigenvalues9,0,0. Rank1. Right null space span{(0,1,0),(0,0,1)}; left null space span{(0,1)}. Shapes2×2,2×3,3×3.",
        "skill": "svd-rectangular-rank"
      },
      {
        "prompt": "Construct an SVD of A=[0,3;2,0], ordering singular values decreasingly. Find a best rank1 approximation and its Frobenius error.",
        "solution": "U=I₂,Σ=diag(3,2),V=[0,1;1,0]. Keep3e₁e₂ᵀ to get A₁=[0,3;0,0]. Discarded singular value2 gives Frobenius error2. Verify UΣVᵀ=A and each singular pair.",
        "skill": "svd-low-rank"
      },
      {
        "prompt": "For A=diag(3,0),b=(6,4), find every least-squares minimizer, the residual, and the minimum-norm minimizer. Give A⁺. Why is (AᵀA)⁻¹Aᵀb unavailable?",
        "solution": "Minimizers(2,t),t real; Ax=(6,0),residual(0,4). Minimum norm at t0 gives(2,0). A⁺=diag(1/3,0). AᵀA=diag(9,0) is singular, so the inverse formula cannot be used.",
        "skill": "pseudoinverse-least-squares"
      },
      {
        "prompt": "Mixed check: C=[1,2;0,0]. Determine rank,eigenvalues,diagonalizability,idempotence,whether it is an orthogonal projection, and its singular values. Justify each with a method of your choice.",
        "solution": "Rank1. Triangular eigenvalues1,0 are distinct, so diagonalizable; eigenvectors e₁ and(−2,1) are independent. C²=C. Not orthogonal projection because C is not symmetric (equivalently its projection residual is not generally perpendicular). CᵀC=[1,2;2,4] has eigenvalues5,0,so singular values√5,0. Singular values need not equal eigenvalue magnitudes for a nonsymmetric matrix.",
        "skill": "mixed-method-selection"
      }
    ]
  }
];
