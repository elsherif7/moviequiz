/* The 10 quiz questions. `answer` is the index (0-3) of the correct option.
   The page shuffles the options for every student. After editing, regenerate the database answer key:
       node make-sql.js            (see README) */
window.QUIZ_QUESTIONS = [
  {
    q: "The MovieLens 100K data is about 94% sparse (93.70%). What does that mean?",
    options: [
      "Most user-movie pairs have no rating at all",
      "94% of the ratings are 4 or 5 stars",
      "94% of the movies are missing a title",
      "94% of the users gave the same rating"
    ],
    answer: 0,
    why: "Only 100,000 of the roughly 1.6 million possible user-movie cells are filled. This sparsity is what makes recommending hard.",
    hint: "Think about the big user x movie table and how many of its cells are empty."
  },
  {
    q: "Which model was our baseline?",
    options: [
      "Matrix factorization trained with ALS",
      "Content-based filtering: ridge regression on each user's ratings of movie genres",
      "Item-based KNN with adjusted cosine similarity",
      "Recommending the newest movie to everyone"
    ],
    answer: 1,
    why: "The baseline uses only movie genres and one user's own ratings. It uses no information from other users, which is what the two improved models add.",
    hint: "It uses only each movie's genres and one user's own ratings. No other users are involved."
  },
  {
    q: "How does item-based collaborative filtering (ItemKNN) predict a user's rating for a movie?",
    options: [
      "It reads the movie's plot and compares the words",
      "It finds users with the same age and gender",
      "It averages every rating the movie ever received",
      "It uses the user's ratings of the most similar movies, where similar means rated alike by the same people"
    ],
    answer: 3,
    why: "Similarity comes purely from rating patterns (adjusted cosine with shrinkage). The prediction is the user's mean plus a weighted average of their ratings of the k nearest movies.",
    hint: "Two movies are similar when the same people rate them alike. Then look at this user's own ratings of those movies."
  },
  {
    q: "In matrix factorization, what are the latent factors?",
    options: [
      "Genre labels written by hand for each movie",
      "The release year and the rating of each movie",
      "Hidden taste numbers learned for every user and every movie from the rating patterns",
      "The age and gender of each user"
    ],
    answer: 2,
    why: "Each user and movie gets a short vector (10 numbers in our run). The prediction is global mean + user bias + movie bias + the dot product of the two vectors.",
    hint: "Nobody writes them by hand. The model learns them: in our run, 10 numbers for every user and every movie."
  },
  {
    q: "Why did we use 5-fold cross-validation?",
    options: [
      "To train on 4 folds and test on the 5th, rotating, so every rating is tested once and all models face the same folds",
      "To make the training run five times faster",
      "To test the model on ratings it has already seen",
      "To remove the users who rated few movies"
    ],
    answer: 0,
    why: "It gives a mean and a standard deviation for every metric, so we can tell a real improvement from noise.",
    hint: "Every rating should get a turn in the test set, and every model should be tested on the same split."
  },
  {
    q: "What is the difference between RMSE and MAE?",
    options: [
      "A higher RMSE means a better model",
      "MAE is always larger than RMSE",
      "RMSE is only used for top-10 lists",
      "RMSE squares the errors, so big mistakes are punished more than in MAE"
    ],
    answer: 3,
    why: "Both are errors, so lower is better. RMSE is always at least as large as MAE, and a big gap between them means the model makes some large misses.",
    hint: "One of them squares the errors before averaging. What does squaring do to a big mistake?"
  },
  {
    q: "Which model had the lowest rating error (RMSE) in our 5-fold cross-validation?",
    options: [
      "Content-based baseline (about 1.021)",
      "Item-based KNN (about 0.933)",
      "GlobalMean (about 1.126)",
      "Matrix factorization (about 0.919)"
    ],
    answer: 3,
    why: "Matrix factorization 0.9192, ItemKNN 0.9326, content-based 1.0212, GlobalMean 1.1257. Matrix factorization and ItemKNN were close on MAE.",
    hint: "Lower is better. Remember the order: GlobalMean was the worst, then our baseline, then the two collaborative models."
  },
  {
    q: "In the top-10 recommendation test (Precision@10), which system scored highest?",
    options: [
      "Matrix factorization",
      "The simple Popularity list (same most-rated movies for everyone)",
      "Item-based KNN",
      "The content-based model"
    ],
    answer: 1,
    why: "Popularity got 0.133, against 0.084 for matrix factorization. People mostly rate well-known movies, so a low rating error does not guarantee the best top-10 list.",
    hint: "Think about which movies people usually rate: ones they already know, which are usually well known."
  },
  {
    q: "What happened in matrix factorization when the regularization was too small (reg = 0.02)?",
    options: [
      "The model ignored taste and predicted only averages",
      "Nothing changed",
      "It overfitted: it memorized the training ratings and the error rose to about 1.03",
      "It trained faster and became the best model"
    ],
    answer: 2,
    why: "Too little penalty lets the model memorize noise. Too much (reg 0.3 or more) underfits. The best value in our sweep was 0.15 (RMSE 0.9192).",
    hint: "Regularization is a penalty. What happens to a model that has almost no penalty and too much freedom?"
  },
  {
    q: "How does MovieMatch handle the cold-start problem for a movie that nobody has rated?",
    options: [
      "It never recommends it",
      "It describes the movie by its content (genres, words in its story, era), so no ratings are needed",
      "It gives it a random rating",
      "It waits until 100 users have rated it"
    ],
    answer: 1,
    why: "The site's matcher compares each movie's content fingerprint with the taste profile built from your picks, so new titles can still be found.",
    hint: "A brand-new movie has no ratings, but what information does it still have about itself?"
  }
];
