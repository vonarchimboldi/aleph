import {q, step} from './prompts.mjs';

export const weekPrompts={
  1:{
    diagnostic:[
      q('Linear combinations','If e₁=(1,0) and e₂=(0,1), which sum equals (3,−1)?',['e₁+3e₂','3e₁−e₂','−3e₁+e₂'],1,'The coordinates are the coefficients of the two basis vectors.'),
      q('Transpose','For [1,2;0,0], what is its transposed first row?',['(2,0)','(1,2)','(1,0)'],2,'A column becomes the corresponding row on transposition.'),
      q('Orthogonality','Which vector is perpendicular to (1,2)?',['(−2,1)','(2,1)','(1,2)'],0,'Its dot product with (1,2) is −2+2=0.')
    ],
    guided:[
      step('image-q','image-a','Send the vector through the map',
        q('Rank and image','Where does A=[1,2;0,0] send (3,−1)?',['(3,−1)','(1,0)','(0,1)'],1,'The first output is 3+2(−1)=1, and the second is zero.'),
        q('Read the columns','What is Ae₂?',['(0,2)','(0,0)','(2,0)'],2,'Multiplying by e₂ selects the second column.')),
      step('transpose-q','transpose-a','Pull back the score',
        q('Adjoint','Which vector directly scores x in the same way as y=(3,7) scores Ax?',['(3,6)','(17,0)','(3,7)'],0,'Transpose A and multiply y. This reads each column of A with the original scoring rule.'),
        q('Expand one coordinate','What is the dot product of (3,7) with the second column (2,0)?',['0','6','14'],1,'Only the first coordinate contributes.')),
      step('project-q','project-a','Compare the two residuals',
        q('Projection','Which output is nearest to (2,1) in the horizontal line?',['Ax=(4,0)','Px=(2,0)','Both tie'],1,'Keeping the horizontal coordinate makes the residual perpendicular to the line.'),
        q('Test perpendicularity','Which residual has dot product zero with e₁?',['(−2,1)','(0,1)','(2,0)'],1,'Dotting with e₁ reads the first coordinate.')),
      step('basis-q','basis-a','Move into the new coordinates',
        q('Change of basis','Which represents A under x=Qy?',['QAQ⁻¹','QᵀA','Q⁻¹AQ'],2,'First multiply by Q, then A, then Q⁻¹.'),
        q('Follow the input','Which vector is the actual old-coordinate input when the new coordinates equal y?', ['Qy','Q⁻¹y','Ay'],0,'The problem specifies x=Qy.'))
    ],
    assessment:[
      q('Kernel','Which input does [2,1;0,0] annihilate?',['(1,−2)','(−2,1)','(1,2)'],0,'The first reading is 2·1−2=0.'),
      q('Image','The columns of B are (1,3) and (−2,−6). Which is true?',['Rank 2','Rank 1 with image along (1,3)','Rank 0'],1,'The second is −2 times the first. One nonzero image direction survives.'),
      q('Projection','For a unit u, what does I−uuᵀ do to u?',['It keeps u','It sends u to −u','It annihilates u'],2,'The first term is u and the second is u(uᵀu)=u.'),
      q('Adjoint','If Aᵀy=0, which statement follows?',['y is perpendicular to col(A)','y is always zero','A=0'],0,'Aᵀy contains the measurements of y along the columns of A.')
    ]
  },
  3:{
    diagnostic:[
      q('Normal scaling','If Z is standard normal, what is Var(3Z−1)?',['3','8','9'],2,'Shifts leave variance unchanged and the scale factor is squared.'),
      q('Quadratic form','For Σ=diag(4,1) what is e₁ᵀΣe₁?',['4','1','5'],0,'The first basis vector selects the first diagonal entry.'),
      q('Covariance','If X and Y are independent and have finite second moments, their covariance is…',['1','0','Their two variances added'],1,'Independence factors the expected product into the product of means.')
    ],
    guided:[
      step('marginal-q','marginal-a','Draw the Gaussian clouds',
        q('Marginals and dependence','As ρ changes in this construction, what changes?', ['Only the joint dependence','Both marginal variances','Both marginal means'],0,'The squared coefficients inside Y sum to 1. The shared component changes the covariance.'),
        q('Y variance','What is ρ² + (√(1−ρ²))²?', ['ρ','1','1−ρ²'],1,'The two squared coefficients add to one.')),
      step('condition-q','condition-a','Compute the conditional distribution',
        q('Conditioning','At X=3 and ρ=1/2, which source variable remains random?', ['Z₁ only','Both','Z₂ only'],2,'X determines Z₁. Independence leaves Z₂ as a fresh standard normal.'),
        q('Recover the source','Solve 3=1+2Z₁. What is Z₁?', ['0','1','2'],1,'Subtract one and divide by two.')),
      step('outer-q','outer-a','Add the second moments',
        q('Covariance as an outer product','What is the covariance of equally likely points ±(1,2)?',['[1,0;0,4]','[1,2;2,4]','[0,0;0,0]'],1,'The mean is zero and both draws have the same outer product.'),
        q('Off-diagonal entry','What is the product of the two coordinates of (−1,−2)?',['−2','0','2'],2,'The two minus signs cancel.')),
      step('distance-q','distance-a','Compare the two distances',
        q('Precision','With Σ=diag(4,1), which point is farther in Mahalanobis distance?', ['(0,2)','(2,0)','They tie'],0,'The same displacement counts more in the lower-variance direction.'),
        q('Standard-deviation units','If the first coordinate has variance 4, how many standard deviations is a displacement of 2?', ['0.5','1','2'],1,'The standard deviation is √4=2.'))
    ],
    assessment:[
      q('Conditioning','With ρ=−1/2 and X=3 in the sensor example, what is E[Y|X=3]?',['−2.5','−1','0.5'],0,'Use −1+(3/2)(−1/2)(3−1)=−2.5.'),
      q('Linear combinations','Var(X)=4, Var(Y)=9 and Cov(X,Y)=−3. What is Var(X+Y)?',['13','7','19'],1,'Add the two variances and twice the covariance, giving 13−6=7.'),
      q('Covariance rank','For Σ=[1,1;1,1], which is true?', ['Both principal variances are 1','A nonzero direction has zero variance','The determinant is 2'],1,'The difference direction (1,−1) lies in the kernel.'),
      q('Affine transformation','Suppose C=diag(2,1) and Y=CX+[4,0]. How does Cov(Y) depend on Cov(X)=Σ?',['CΣCᵀ','CΣ+Cᵀ','Σ+[4,0;0,0]'],0,'Centering removes the shift. The transformation multiplies the centered vector on both sides of its outer product.')
    ]
  },
  4:{
    diagnostic:[
      q('Quadratic forms','For diagonal C=diag(5,2), which unit axis maximizes wᵀCw?',['e₂','e₁','Both tie'],1,'The first axis is weighted by 5 and the second by 2.'),
      q('Centering','For raw values 2, 4, 6, what is the centered middle value?',['4','2','0'],2,'Subtract the mean, which is 4.'),
      q('Projection','If a point lies on a projection line, what is its orthogonal reconstruction error?',['Zero','Its original squared norm','Its score'],0,'Projection keeps every point already on the line.')
    ],
    guided:[
      step('variance-q','variance-a','Find the leading direction',
        q('Variance maximization','Which line should lead for the four points?', ['The horizontal axis','The line x₁=x₂','The line x₁=−x₂'],1,'The largest two points lie on the sum axis, giving it the larger squared spread.'),
        q('Look at the largest point','Which of these lines contains (2,2)?',['x₂=0','x₁=x₂','x₁=−x₂'],1,'On the sum line, the two coordinates agree.')),
      step('error-q','error-a','Reconstruct and measure the error',
        q('Reconstruction','What scalar t minimizes ‖x−tw‖² for a unit w?', ['wᵀx','‖x‖','0 for every x'],0,'The optimal residual has zero dot product with w.'),
        q('Perpendicular residual','What is wᵀ(x−tw) for a unit w?', ['wᵀx+t','wᵀx−t','wᵀx−2t'],1,'Use wᵀw=1. Set this expression to zero.')),
      step('scale-q','scale-a','Check the effect of a unit change',
        q('Covariance and correlation','Which choice is invariant to this positive change of units on one feature?', ['Covariance PCA on the raw readings','Correlation PCA','Both'],1,'Dividing by the feature standard deviation cancels a positive unit scale.'),
        q('Standardization','If all readings of one centered feature are multiplied by 4, by what factor does its standard deviation change?', ['1','2','4'],2,'The variance changes by 16, so the standard deviation changes by 4.')),
      step('target-q','target-a','Compare reconstruction with prediction',
        q('Predictive information','Which coordinate carries the label in the two-class example?', ['The horizontal coordinate','The vertical coordinate','Neither'],1,'The label moves the vertical center, while the horizontal noise is independent of the label in the generating process.'),
        q('Read the generators','Does the label change the center of X or Y here?', ['X','Y','Both'],1,'The class offsets ±0.8 appear only in Y.'))
    ],
    assessment:[
      q('Explained variance','Eigenvalues are 6,3,1. What fraction is captured by two PCs?', ['60%','70%','90%'],2,'The first two keep 9 of 10 total variance.'),
      q('Reconstruction','For the same eigenvalues 6,3,1, what average squared error remains after retaining one PC?', ['1','4','6'],1,'Sum the discarded variances 3 and 1.'),
      q('Scores and directions','Which quantity stores the coordinate of a centered point x along PC w?', ['wᵀx','xᵀx','The covariance eigenvalue of w'],0,'The score is the dot product with the principal direction.'),
      q('Objective choice','A small-variance feature predicts the target perfectly. What is guaranteed about ordinary PCA?', ['It must retain this feature first','Its objective accounts for the label','It can discard this direction while minimizing squared reconstruction error'],2,'PCA optimizes a reconstruction objective without target labels.')
    ]
  },
  6:{
    diagnostic:[
      q('Outer product','For vectors u and v, which expression is a matrix?', ['uᵀv','uvᵀ','Both'],1,'The outer product writes one output column for each input coordinate.'),
      q('Singular values','For A=diag(3,1), what is the largest output length over unit inputs?', ['3','1','9'],0,'The largest singular value is the largest gain.'),
      q('PCA','Which quantity is the error after keeping only the first axis of covariance diag(4,1)?',['0','4','1'],2,'PCA discards variance 1.')
    ],
    guided:[
      step('rank-one-q','rank-one-a','Build the rank-one map',
        q('Read and write','What is (1,2)(3,−1)ᵀ(2,1)?',['(5,10)','(6,−1)','(2,4)'],0,'Read 3·2−1=5, then write five copies of (1,2).'),
        q('First read the input','What is (3,−1)ᵀ(2,1)?',['1','5','7'],1,'The scalar measurement multiplies matching entries and adds.')),
      step('decompose-q','decompose-a','Reconstruct both directions',
        q('Exact reconstruction','How many rank-one terms does [2,1;1,2] need at minimum?', ['One','Two','Four'],1,'Both independent eigenvectors have nonzero eigenvalues and each term can supply one direction.'),
        q('Count the output directions','What happens to the sum and difference directions under [2,1;1,2]?', ['Both survive','The difference direction is zero','The sum direction is zero'],0,'Their gains are 3 and 1.')),
      step('approx-q','approx-a','Measure the truncation error',
        q('Approximation','For diag(5,2), what is the discarded rank-one component’s operator norm and squared Frobenius norm?', ['2 and 4','2 and 2','5 and 25'],0,'The remaining matrix is diag(0,2). It has one nonzero singular value, 2.'),
        q('Isolate what remains','After retaining diag(5,0), which entry of the error matrix is nonzero?', ['Top-left','Bottom-right','Both diagonal entries'],1,'Subtract the retained top-left entry from the original.')),
      step('update-q','update-a','Test the rank-one update',
        q('Perturbation','When does diag(3,2.8+δ) first tie in its two positive gains?', ['δ=0','δ=0.2','δ=2.8'],1,'Set 2.8+δ=3.'),
        q('Compare the two gains','If δ=0.1, which diagonal gain is larger?', ['3','2.8+δ','They tie'],0,'The updated second diagonal is 2.9.'))
    ],
    assessment:[
      q('Frobenius error','An SVD has singular values 6,3,2. What is the squared Frobenius error of the best rank-one approximation?', ['5','9','13'],2,'Discard the terms with singular values 3 and 2. Square and add.'),
      q('Worst-case error','For singular values 6,3,2, what is the best rank-one spectral error?', ['3','5','13'],0,'The next remaining singular value is 3.'),
      q('Composition','If vᵀa=0, what is (uvᵀ)(abᵀ)?',['Always rank 2','The zero matrix','The identity on span(u)'],1,'The inner factor is the single scalar vᵀa.'),
      q('Update versus model','If a learned update has rank at most r, what can be said about the base-plus-update matrix?', ['It always has rank at most r','It can retain full rank','Its rank is always the sum of the two ranks'],1,'For example, if the base is I and the update is a positive addition to one diagonal entry, the result is still invertible.')
    ]
  }
};
