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
    hint: "Think about the home page of Netflix or YouTube. It is different for every person, and it is built to show each person things they will probably enjoy."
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
    hint: "Netflix says that most of what people watch comes from its suggestions, not from searching. \"Most\" means more than half, so you can already remove two options."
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
    hint: "Read the question again: the movies have the \"same features\" as the ones you liked. Which method compares what a movie IS (its genres) and not what other users did?"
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
    hint: "This method does not look at the title, the year or the director. It only has the table of ratings: who rated which movie. Two movies are close when their columns of ratings look alike."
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
    hint: "\"Factorization\" means breaking one big table into two small tables. The small tables hold a few numbers for every user and every movie. These numbers are not in the data; the model discovers them."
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
    hint: "The name gives you one number: 100K = 100,000 ratings. Also, most cells of the user x movie table are empty, so users x movies must be much bigger than 100,000. Check each option."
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
    hint: "Think of an exam. The model should learn from most of the data and then be tested on a part it has never seen. It must never be tested on data it trained on."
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
    hint: "RMSE means Root Mean Squared Error. It is an error, so do you want it big or small? And because the mistakes are squared, a mistake of 2 counts four times as much as a mistake of 1."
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
    hint: "Remove the simple models first: the global mean gives every user the same prediction, so it is a weak baseline. Then ask which model uses more than one source of information."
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
    hint: "A model that is not sure predicts close to the average rating. So which ratings are the furthest from the average, and the hardest to predict?"
  }
];
