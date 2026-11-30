// Built-in recipes bundled with the app. They are read-only and never stored;
// App.jsx appends the user's own recipes (services/recipeStorage.js), which
// use the same shape:
//
//   id                  unique string; planned meals link to it via recipeId
//   title, description  display text (not translated)
//   imageUrl            image URL (user recipes store a data: URL instead)
//   tags                subset of RECIPE_TAGS in services/recipeStorage.js
//   mealType            one of MEAL_CATEGORIES ('Breakfast', 'Lunch', ...)
//   prepMinutes, cookMinutes  whole minutes
//   servings            how many servings the ingredient amounts make; used
//                       as the base when scaling to other serving counts
//   caloriesPerServing  optional kcal estimate
//   ingredients         [{ name, amount }], amount is free text like "1/2 cup"
//   steps               ordered list of instruction strings
//
// caloriesPerServing values are approximate (kcal), computed with
// src/utils/calorieEstimator.js from each recipe's ingredients.
export const RECIPES = [
  {
    id: 'creamy-tomato-pasta',
    title: 'Creamy Tomato Pasta',
    description: 'A cozy weeknight pasta with a silky tomato cream sauce.',
    imageUrl:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80',
    tags: ['Vegetarian'],
    mealType: 'Dinner',
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    caloriesPerServing: 820,
    ingredients: [
      { name: 'Pasta', amount: '250 g' },
      { name: 'Tomato sauce', amount: '1 cup' },
      { name: 'Heavy cream', amount: '1/2 cup' },
      { name: 'Garlic', amount: '2 cloves' },
      { name: 'Olive oil', amount: '1 tbsp' },
      { name: 'Parmesan', amount: '1/4 cup' },
    ],
    steps: [
      'Cook pasta until al dente.',
      'Sauté garlic in olive oil until fragrant.',
      'Stir in tomato sauce and cream; simmer 5 minutes.',
      'Toss with pasta and finish with Parmesan.',
    ],
  },
  {
    id: 'chickpea-buddha-bowl',
    title: 'Chickpea Buddha Bowl',
    description: 'A colorful bowl packed with roasted chickpeas and fresh veggies.',
    imageUrl:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
    tags: ['Vegan', 'High Protein'],
    mealType: 'Lunch',
    prepMinutes: 15,
    cookMinutes: 20,
    servings: 2,
    caloriesPerServing: 667,
    ingredients: [
      { name: 'Chickpeas', amount: '1 can' },
      { name: 'Quinoa', amount: '1 cup' },
      { name: 'Sweet potato', amount: '1 medium' },
      { name: 'Kale', amount: '2 cups' },
      { name: 'Tahini', amount: '2 tbsp' },
      { name: 'Lemon juice', amount: '1 tbsp' },
    ],
    steps: [
      'Cook quinoa according to package directions.',
      'Roast chickpeas and cubed sweet potato until golden.',
      'Massage kale with a little lemon juice.',
      'Assemble bowls and drizzle with tahini sauce.',
    ],
  },
  {
    id: 'lemon-herb-chicken',
    title: 'Lemon Herb Chicken',
    description: 'Juicy pan-seared chicken brightened with lemon and fresh herbs.',
    imageUrl:
      'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=800&q=80',
    tags: ['High Protein', 'Gluten-Free'],
    mealType: 'Dinner',
    prepMinutes: 12,
    cookMinutes: 18,
    servings: 4,
    caloriesPerServing: 355,
    ingredients: [
      { name: 'Chicken breasts', amount: '4' },
      { name: 'Lemon', amount: '1' },
      { name: 'Garlic', amount: '3 cloves' },
      { name: 'Olive oil', amount: '2 tbsp' },
      { name: 'Fresh herbs', amount: '2 tbsp' },
      { name: 'Salt and pepper', amount: 'to taste' },
    ],
    steps: [
      'Season chicken with salt, pepper, and chopped herbs.',
      'Sear in olive oil until golden on both sides.',
      'Add garlic and lemon juice; finish cooking through.',
      'Rest briefly, then slice and serve.',
    ],
  },
  {
    id: 'overnight-oats',
    title: 'Overnight Oats',
    description: 'Make-ahead breakfast oats with fruit and a touch of honey.',
    imageUrl:
      'https://images.unsplash.com/photo-1517673400267-0251440c45dc?auto=format&fit=crop&w=800&q=80',
    tags: ['Vegetarian'],
    mealType: 'Breakfast',
    prepMinutes: 5,
    cookMinutes: 0,
    servings: 1,
    caloriesPerServing: 354,
    ingredients: [
      { name: 'Rolled oats', amount: '1/2 cup' },
      { name: 'Milk', amount: '1/2 cup' },
      { name: 'Greek yogurt', amount: '1/4 cup' },
      { name: 'Honey', amount: '1 tsp' },
      { name: 'Berries', amount: '1/2 cup' },
      { name: 'Chia seeds', amount: '1 tsp' },
    ],
    steps: [
      'Stir oats, milk, yogurt, honey, and chia in a jar.',
      'Top with berries, cover, and refrigerate overnight.',
      'Stir before eating; add a splash of milk if needed.',
    ],
  },
  {
    id: 'veggie-stir-fry',
    title: 'Veggie Stir Fry',
    description: 'A quick skillet of crisp vegetables in a savory garlic sauce.',
    imageUrl:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    tags: ['Vegan', 'Vegetarian'],
    mealType: 'Dinner',
    prepMinutes: 10,
    cookMinutes: 12,
    servings: 3,
    caloriesPerServing: 250,
    ingredients: [
      { name: 'Broccoli', amount: '2 cups' },
      { name: 'Bell peppers', amount: '2' },
      { name: 'Carrots', amount: '2' },
      { name: 'Soy sauce', amount: '3 tbsp' },
      { name: 'Garlic', amount: '2 cloves' },
      { name: 'Sesame oil', amount: '1 tbsp' },
      { name: 'Rice', amount: '2 cups cooked' },
    ],
    steps: [
      'Slice vegetables into even, bite-sized pieces.',
      'Stir-fry garlic in sesame oil for 30 seconds.',
      'Add vegetables and cook until crisp-tender.',
      'Toss with soy sauce and serve over rice.',
    ],
  },
  {
    id: 'turkey-chili',
    title: 'Turkey Chili',
    description: 'A hearty, protein-rich chili that simmers into deep flavor.',
    imageUrl:
      'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=800&q=80',
    tags: ['High Protein', 'Gluten-Free'],
    mealType: 'Dinner',
    prepMinutes: 15,
    cookMinutes: 35,
    servings: 6,
    caloriesPerServing: 212,
    ingredients: [
      { name: 'Ground turkey', amount: '1 lb' },
      { name: 'Kidney beans', amount: '1 can' },
      { name: 'Diced tomatoes', amount: '1 can' },
      { name: 'Onion', amount: '1' },
      { name: 'Chili powder', amount: '2 tbsp' },
      { name: 'Cumin', amount: '1 tsp' },
      { name: 'Chicken broth', amount: '1 cup' },
    ],
    steps: [
      'Brown turkey with onion until cooked through.',
      'Stir in spices and cook 1 minute.',
      'Add tomatoes, beans, and broth; simmer 30 minutes.',
      'Taste, adjust seasoning, and serve hot.',
    ],
  },
  {
    id: 'greek-yogurt-berry-parfait',
    title: 'Greek Yogurt Berry Parfait',
    description: 'Creamy Greek yogurt layered with fresh berries, oats, chia, and a little honey.',
    imageUrl:
      'https://images.unsplash.com/photo-1653542772885-ad3ce0f86f52?q=80&w=772&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    tags: ['Vegetarian', 'High Protein'],
    mealType: 'Snack',
    prepMinutes: 10,
    cookMinutes: 0,
    servings: 2,
    caloriesPerServing: 202,
    ingredients: [
      { name: 'Plain Greek yogurt', amount: '1 cup' },
      { name: 'Blueberries', amount: '1/2 cup' },
      { name: 'Strawberries', amount: '1/2 cup, hulled and sliced' },
      { name: 'Rolled oats', amount: '1/4 cup' },
      { name: 'Chia seeds', amount: '2 tsp' },
      { name: 'Honey', amount: '2 tsp' },
    ],
    steps: [
      'Stir the chia seeds into the Greek yogurt and let stand for 5 minutes to thicken slightly.',
      'Spoon half of the yogurt into two serving glasses or jars.',
      'Add a layer of blueberries and sliced strawberries, then divide the remaining yogurt between the glasses.',
      'Top with the remaining berries and rolled oats, drizzle with honey, and serve.',
    ],
  },
  {
    id: 'smoky-roasted-chickpeas',
    title: 'Smoky Roasted Chickpeas',
    description: 'Crisp oven-roasted chickpeas seasoned with smoked paprika and cumin.',
    imageUrl:
      'https://images.unsplash.com/photo-1521763069287-579ca77694e8?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    tags: ['Vegan', 'Vegetarian', 'High Protein', 'Gluten-Free'],
    mealType: 'Snack',
    prepMinutes: 10,
    cookMinutes: 25,
    servings: 4,
    caloriesPerServing: 130,
    ingredients: [
      { name: 'Chickpeas', amount: '1 can (15 oz), drained and rinsed' },
      { name: 'Olive oil', amount: '1 tbsp' },
      { name: 'Smoked paprika', amount: '1/2 tsp' },
      { name: 'Ground cumin', amount: '1/4 tsp' },
      { name: 'Fine salt', amount: '1/4 tsp' },
      { name: 'Black pepper', amount: '1/8 tsp' },
    ],
    steps: [
      'Heat the oven to 425°F (220°C) and line a rimmed baking sheet with parchment.',
      'Drain and rinse the chickpeas, then pat them very dry with a clean kitchen towel; remove any loose skins.',
      'Toss the chickpeas with olive oil, smoked paprika, cumin, salt, and black pepper until evenly coated.',
      'Spread in a single layer and roast for 25 minutes, shaking the pan once halfway through, until crisp and golden.',
      'Let cool for 5 minutes to crisp further, then serve warm or at room temperature.',
    ],
  },
];
