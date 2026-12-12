/* The 10 quiz questions. `answer` is the index (0-3) of the correct option.
   The options appear in this order for every student. After editing, regenerate the database answer key:
       node make-sql.js            (see README) */
window.QUIZ_QUESTIONS = [
  {
    q: "What does a recommender system do?",
    options: [
      "It deletes movies that nobody watches",
      "It suggests the items most relevant to each user",
      "It edits movies for each viewer",
      "It counts how many people watch a movie"
    ],
    answer: 1,
    why: "A recommender looks at what a user likes and suggests the items most relevant to that person, so every user can see a different list.",
    hint: "Think about what Netflix shows you on the home screen."
  },
  {
    q: "About what share of the hours streamed on Netflix is influenced by its recommender?",
    options: [
      "20%",
      "40%",
      "60%",
      "80%"
    ],
    answer: 3,
    why: "Netflix has reported that about 80% of the hours streamed come from titles suggested by its recommender, so it drives most of what people watch.",
    hint: "It is much more than half."
  },
  {
    q: "Which method recommends movies with the same features (such as genres) as the movies you rated highly?",
    options: [
      "Content-based filtering",
      "Item-based collaborative filtering",
      "Matrix factorization",
      "A most-popular list"
    ],
    answer: 0,
    why: "Content-based filtering compares the features of movies, such as genres, with the movies you liked. Collaborative methods use other people's ratings instead.",
    hint: "This method looks at what the movie IS, not at who else watched it."
  },
  {
    q: "In item-based collaborative filtering, when are two movies similar?",
    options: [
      "When they have the same title",
      "When they came out in the same year",
      "When the same people rate them alike",
      "When they have the same director"
    ],
    answer: 2,
    why: "Item-based CF uses only the ratings. Two movies are similar when many users give them similar ratings, whatever their title, year or director.",
    hint: "This method only uses the ratings table."
  },
  {
    q: "What does the matrix factorization model learn about each user and each movie?",
    options: [
      "Their age and gender",
      "Their exact list of genres",
      "A few hidden \"taste factors\"",
      "Their favorite actors"
    ],
    answer: 2,
    why: "Matrix factorization learns a small set of hidden factors for every user and every movie. A high match between them means a high predicted rating.",
    hint: "The factors are not written in the data. The model finds them by itself."
  },
  {
    q: "What does the MovieLens 100K dataset contain?",
    options: [
      "943 users, 1,682 movies and 100,000 ratings",
      "100 users and 1,000 movies",
      "10,000 users and 100 movies",
      "1,682 users and 943 movies"
    ],
    answer: 0,
    why: "MovieLens 100K has 943 users, 1,682 movies and 100,000 ratings. Remember that there are more movies than users.",
    hint: "The name 100K tells you the number of ratings."
  },
  {
    q: "What happens in each round of 5-fold cross-validation?",
    options: [
      "Four folds train the model and the fifth fold tests it",
      "All the ratings are used for both training and testing",
      "One fold trains the model and four folds test it",
      "The model is trained on the test fold"
    ],
    answer: 0,
    why: "The data is split into 5 folds. Each round trains on 4 folds and tests on the remaining one, and every fold is the test fold once.",
    hint: "The model must never be tested on data it trained on."
  },
  {
    q: "Which statement about RMSE is correct?",
    options: [
      "Higher is better",
      "It counts the movies we recommend",
      "It only works for popular movies",
      "Lower is better, and big mistakes count more"
    ],
    answer: 3,
    why: "RMSE measures the error of the predicted ratings. A lower value means better predictions, and because errors are squared, big mistakes count more.",
    hint: "It is an error, so you want it to be small."
  },
  {
    q: "Which of these models had the best (lowest) RMSE in the results?",
    options: [
      "Content-based baseline",
      "Hybrid",
      "Item-based CF",
      "Global mean"
    ],
    answer: 1,
    why: "In our results the hybrid model had the lowest RMSE, because it combines the strengths of the different models.",
    hint: "The best model combined more than one idea."
  },
  {
    q: "Where did the models make their biggest errors?",
    options: [
      "On very popular movies",
      "On users with the most ratings",
      "On extreme ratings (1 star and 5 stars)",
      "On 3-star ratings"
    ],
    answer: 2,
    why: "Models tend to predict values near the average, so they miss the extreme 1-star and 5-star ratings the most.",
    hint: "Predictions stay close to the middle, so which ratings are far from the middle?"
  }
];
