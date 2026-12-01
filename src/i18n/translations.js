// UI text translations for Spanish and German.
//
// The English text itself is the lookup key: components call t('Grocery List')
// and English needs no table at all. To add a string, write it in English in
// the component, then add the same key with its translation under `es` and
// `de` below. A key missing from a table simply shows the English text.
//
// Placeholders such as {name} or {error} are filled in from the `values`
// argument of translate()/t(); keep them identical in every language.
export const SUPPORTED_LANGUAGES = ['en', 'es', 'de'];

// BCP 47 locale per language, used for <html lang> and for date formatting in
// the Meal Planner.
export const LOCALES = {
  en: 'en-US',
  es: 'es-ES',
  de: 'de-DE',
};

const translations = {
  es: {
    'Plan. Shop. Prep.': 'Planifica. Compra. Prepara.',
    'Main menu': 'Menú principal',
    'Main Menu': 'Menú principal',
    Dashboard: 'Panel',
    'Meal Planner': 'Planificador de comidas',
    Recipes: 'Recetas',
    'Grocery List': 'Lista de compras',
    'Good morning!': '¡Buenos días!',
    'Good afternoon!': '¡Buenas tardes!',
    'Good evening!': '¡Buenas tardes!',
    'Good night!': '¡Buenas noches!',
    "Let's make this week easier.": 'Hagamos que esta semana sea más fácil.',
    'Plan your meals, organize your groceries, and stay on top of prep.':
      'Planifica tus comidas, organiza tus compras y prepara todo con tiempo.',
    'Plan a Meal': 'Planificar una comida',
    'Planned Meals': 'Comidas planificadas',
    'View meal plan': 'Ver plan de comidas',
    'Planned this week': 'Planificadas esta semana',
    'Grocery Progress': 'Progreso de compras',
    'Open grocery list': 'Abrir lista de compras',
    'SMART GROCERY LIST': 'LISTA INTELIGENTE DE COMPRAS',
    'Keep track of the items you need to buy.':
      'Haz seguimiento de los productos que necesitas comprar.',
    'Remove all purchased items?': '¿Quitar todos los productos comprados?',
    'Clear Purchased': 'Quitar comprados',
    'Add Item': 'Añadir producto',
    'Recipe generation will be connected to the Meal Planner later.':
      'La generación de recetas se conectará al planificador de comidas más adelante.',
    'Regenerate from Plan': 'Volver a generar desde el plan',
    'SHOPPING PROGRESS': 'PROGRESO DE COMPRAS',
    '{purchased} of {total} items purchased':
      '{purchased} de {total} productos comprados',
    Purchased: 'Comprados',
    Remaining: 'Restantes',
    'Shop smarter with one organized list.':
      'Compra mejor con una lista organizada.',
    'Add your grocery items here. Later, planned recipes will automatically add their ingredients and combine duplicate items.':
      'Añade aquí los productos que necesitas. Más adelante, las recetas planificadas añadirán sus ingredientes y combinarán los productos repetidos.',
    'Grocery Items': 'Productos de la compra',
    // Grocery aisle categories
    Produce: 'Frutas y verduras',
    'Meat & Seafood': 'Carne y pescado',
    'Dairy & Eggs': 'Lácteos y huevos',
    Bakery: 'Panadería',
    Pantry: 'Despensa',
    'Spices & Seasoning': 'Especias y condimentos',
    Frozen: 'Congelados',
    Other: 'Otros',
    '{category}, {purchased} of {total} purchased':
      '{category}, {purchased} de {total} comprados',
    'Your grocery list is empty': 'Tu lista de compras está vacía',
    'Add your first grocery item to get started.':
      'Añade tu primer producto para empezar.',
    'Mark as not purchased': 'Marcar como no comprado',
    'Mark as purchased': 'Marcar como comprado',
    'To Buy': 'Por comprar',
    Undo: 'Deshacer',
    'Planned Recipes': 'Recetas planificadas',
    'Recipe ingredients will appear here when the Meal Planner is connected.':
      'Cuando se conecte el planificador de comidas, aquí aparecerán los ingredientes de las recetas.',
    'Coming later': 'Próximamente',
    'Enter grocery item:': 'Escribe un producto:',
    'Enter quantity:': 'Escribe una cantidad:',
    'No groceries needed yet': 'Aún no necesitas comprar nada',
    'Add meals in the Meal Planner to add their ingredients to this list.':
      'Añade comidas en el planificador para incluir sus ingredientes en esta lista.',
    'Shopping progress': 'Progreso de compras',
    'Needs more': 'Hace falta más',
    'To buy': 'Por comprar',
    'Needed for': 'Necesario para',
    'Planned meals requiring {name}': 'Comidas planificadas que necesitan {name}',
    'Mark {name} as purchased': 'Marcar {name} como comprado',
    'Mark {name} as not purchased': 'Marcar {name} como no comprado',
    "Add ingredients to this week's meals.": 'Añade ingredientes a las comidas de esta semana.',
    'Everything is purchased': 'Ya compraste todo',
    item: 'producto',
    items: 'productos',
    'left to buy': 'por comprar',
    'of': 'de',
    purchased: 'comprados',
    'Grocery items purchased': 'Productos comprados',
    'Prep Tasks': 'Tareas de preparación',
    'Explore prep options': 'Ver opciones de preparación',
    'Coming Soon': 'Próximamente',
    'Cooking tasks will appear here.': 'Aquí aparecerán las tareas de cocina.',
    'Recipes in your library': 'Recetas en tu biblioteca',
    'Browse recipes': 'Explorar recetas',
    'Meal Plan': 'Plan de comidas',
    'Coming Up This Week': 'Esta semana',
    'View Full Plan': 'Ver plan completo',
    'No meals planned yet.': 'Aún no hay comidas planificadas.',
    'Your weekly plan will show up here once you add a meal.':
      'Tu plan semanal aparecerá aquí cuando añadas una comida.',
    'Plan Your First Meal': 'Planifica tu primera comida',
    Today: 'Hoy',
    'Weekly summary': 'Resumen semanal',
    'Weekly meal calendar': 'Calendario semanal de comidas',
    past: 'pasado',
    'View Plan': 'Ver plan',
    'Nothing planned for today.': 'No hay nada planificado para hoy.',
    "Add a meal to today's plan to see its shopping and meals here.":
      'Añade una comida al plan de hoy para ver aquí sus compras y comidas.',
    'Grocery Shopping': 'Compra de alimentos',
    'View Recipe Steps': 'Ver pasos de la receta',
    'Cooking Steps': 'Pasos de cocina',
    'Click a step number to mark it complete.': 'Haz clic en el número de un paso para marcarlo como completado.',
    'Mark step {number} complete': 'Marcar el paso {number} como completado',
    'Mark step {number} incomplete': 'Marcar el paso {number} como incompleto',
    'Next Meal': 'Próxima comida',
    'No upcoming meals planned.': 'No hay próximas comidas planificadas.',
    'No recipe steps available for this meal yet.': 'Aún no hay pasos de receta para esta comida.',
    "Today's meals don't list any ingredients yet.": 'Las comidas de hoy aún no tienen ingredientes.',
    "Everything for today's meals is purchased.": 'Ya compraste todo lo necesario para hoy.',
    'More needed: {quantity} for the week': 'Hace falta más: {quantity} para esta semana',
    '{quantity} needed this week': 'Se necesitan {quantity} esta semana',
    'No tasks yet! Add your first task above.': '¡Aún no hay tareas! Añade tu primera tarea arriba.',
    'No {filter} tasks.': 'No hay tareas {filter}.',
    'No active tasks.': 'No hay tareas activas.',
    'No completed tasks.': 'No hay tareas completadas.',
    'Filter tasks by status': 'Filtrar tareas por estado',
    All: 'Todas',
    Active: 'Activas',
    Completed: 'Completadas',
    'Edit Task': 'Editar tarea',
    'Add Task': 'Añadir tarea',
    Title: 'Título',
    Description: 'Descripción',
    'Due Date': 'Fecha límite',
    Priority: 'Prioridad',
    Low: 'Baja',
    Medium: 'Media',
    High: 'Alta',
    'Task Type': 'Tipo de tarea',
    General: 'General',
    Cooking: 'Cocina',
    'Update Task': 'Actualizar tarea',
    Cancel: 'Cancelar',
    'Title is required.': 'El título es obligatorio.',
    'Due:': 'Vence:',
    None: 'Ninguna',
    Type: 'Tipo',
    Incomplete: 'Incompleta',
    'Mark Incomplete': 'Marcar como incompleta',
    'Mark Complete': 'Marcar como completada',
    Edit: 'Editar',
    Delete: 'Eliminar',
    Remove: 'Quitar',
    '02 — WEEKLY PLAN': '02 — PLAN SEMANAL',
    'Build a weekly plan that works for you.': 'Crea un plan semanal a tu medida.',
    'Saved meals could not be loaded: {error}': 'No se pudieron cargar las comidas guardadas: {error}',
    'Add Meal': 'Añadir comida',
    'Change week': 'Cambiar semana',
    'Previous week': 'Semana anterior',
    'Next week': 'Semana siguiente',
    'CHANGE WEEK': 'CAMBIAR SEMANA',
    'Choose any date in the week': 'Elige una fecha de esa semana',
    meal: 'comida',
    meals: 'comidas',
    planned: 'planificadas',
    Breakfast: 'Desayuno',
    Lunch: 'Almuerzo',
    Dinner: 'Cena',
    Snack: 'Merienda',
    'Add meal': 'Añadir comida',
    'Add {category} for {weekday}, {date}': 'Añadir {category} para {weekday}, {date}',
    'REMOVE FROM YOUR PLAN': 'QUITAR DE TU PLAN',
    'Remove this meal?': '¿Quitar esta comida?',
    '“{name}” will be removed from your weekly plan.':
      '“{name}” se quitará de tu plan semanal.',
    'Keep Meal': 'Conservar comida',
    'Remove Meal': 'Quitar comida',
    'UPDATE YOUR PLAN': 'ACTUALIZA TU PLAN',
    'PLAN A MEAL': 'PLANIFICA UNA COMIDA',
    'Edit Meal': 'Editar comida',
    'Close dialog': 'Cerrar diálogo',
    'Meal preview': 'Vista previa de la comida',
    'Ingredient {number}': 'Ingrediente {number}',
    'Quantity for ingredient {number}': 'Cantidad del ingrediente {number}',
    'Remove ingredient {number}': 'Quitar ingrediente {number}',
    'Choose a recipe': 'Elige una receta',
    'Custom meal': 'Comida personalizada',
    'No recipes available yet': 'Todavía no hay recetas disponibles',
    'Selecting a recipe fills in its name, ingredients, prep time, and image.':
      'Al elegir una receta se completan su nombre, ingredientes, tiempo e imagen.',
    'Meal name': 'Nombre de la comida',
    'e.g. Roasted vegetable bowl': 'p. ej., bol de verduras asadas',
    'Calendar date': 'Fecha del calendario',
    'Meal category': 'Tipo de comida',
    'Choose a category': 'Elige una categoría',
    Ingredients: 'Ingredientes',
    'Add an ingredient name and an optional quantity.':
      'Añade el nombre de un ingrediente y, si quieres, la cantidad.',
    Ingredient: 'Ingrediente',
    'Quantity (optional)': 'Cantidad (opcional)',
    'Add ingredient': 'Añadir ingrediente',
    'Preparation time': 'Tiempo de preparación',
    'Food image': 'Imagen del plato',
    'Choose file': 'Elegir archivo',
    'No file selected': 'Ningún archivo seleccionado',
    '(optional)': '(opcional)',
    min: 'min',
    'Remove image': 'Quitar imagen',
    'already contains “{name}”. Edit the existing meal or choose another slot.':
      'ya tiene “{name}”. Edita la comida existente o elige otro horario.',
    '{category} on {date} already contains “{name}”. Edit the existing meal or choose another slot.':
      'El {category} del {date} ya tiene “{name}”. Edita la comida existente o elige otro horario.',
    'Edit existing meal': 'Editar comida existente',
    'Meal name is required.': 'El nombre de la comida es obligatorio.',
    'Choose a calendar date.': 'Elige una fecha.',
    'Choose a meal category.': 'Elige un tipo de comida.',
    'Preparation time must be a nonnegative number of minutes.':
      'El tiempo de preparación debe ser un número de minutos igual o mayor que cero.',
    'Choose an image file.': 'Elige un archivo de imagen.',
    'The selected image could not be read.': 'No se pudo leer la imagen seleccionada.',
    'Save Changes': 'Guardar cambios',
    'Save Meal': 'Guardar comida',
    'Recipe could not be saved: {error}': 'No se pudo guardar la receta: {error}',
    'Meal could not be saved: {error}': 'No se pudo guardar la comida: {error}',
    'Meal could not be removed: {error}': 'No se pudo quitar la comida: {error}',
    'Meal data could not be saved because its format is invalid.':
      'No se pudo guardar la comida porque su formato no es válido.',
    'Are you sure you want to delete this task?': '¿Seguro que quieres eliminar esta tarea?',
    '03 — Recipe Library': '03 — BIBLIOTECA DE RECETAS',
    'Find something delicious to make.': 'Encuentra algo delicioso para cocinar.',
    'Add Recipe': 'Añadir receta',
    'Select recipe': 'Elegir receta',
    'Cancel selection': 'Cancelar selección',
    'Select a recipe for your meal. It will be added to the selected day and meal category.':
      'Elige una receta para tu comida. Se añadirá al día y tipo de comida seleccionados.',
    'CREATE A RECIPE': 'CREA UNA RECETA',
    'Recipe name': 'Nombre de la receta',
    'Recipe name is required.': 'El nombre de la receta es obligatorio.',
    'Meal category is required.': 'El tipo de comida es obligatorio.',
    'Ingredients are required.': 'Los ingredientes son obligatorios.',
    'Add an ingredient name and a quantity.': 'Añade el nombre y la cantidad de cada ingrediente.',
    Quantity: 'Cantidad',
    'Cooking instructions': 'Instrucciones de preparación',
    'Cooking instructions are required.': 'Las instrucciones de preparación son obligatorias.',
    'Enter each instruction on a separate line.': 'Escribe cada paso en una línea distinta.',
    'Preparation time is required.': 'El tiempo de preparación es obligatorio.',
    'Cook time': 'Tiempo de cocción',
    'Cook time is required.': 'El tiempo de cocción es obligatorio.',
    'Time must be a nonnegative whole number.': 'El tiempo debe ser un número entero igual o mayor que cero.',
    Servings: 'Porciones',
    'Servings is required.': 'El número de porciones es obligatorio.',
    'Servings must be a positive whole number.': 'Las porciones deben ser un número entero positivo.',
    'Food image is required.': 'La imagen del plato es obligatoria.',
    'Dietary tags': 'Etiquetas dietéticas',
    'Select any that apply.': 'Selecciona las que correspondan.',
    'Save Recipe': 'Guardar receta',
    'Saved recipes could not be loaded: {error}':
      'No se pudieron cargar las recetas guardadas: {error}',
    'Unknown error': 'Error desconocido',
    'Selected recipe could not be found.': 'No se encontró la receta seleccionada.',
    'Search and filter recipes': 'Buscar y filtrar recetas',
    'Search recipes': 'Buscar recetas',
    'Search recipes or ingredients...': 'Buscar recetas o ingredientes...',
    'Meal type': 'Tipo de comida',
    'Prep time': 'Tiempo de preparación',
    Dietary: 'Dieta',
    'Sort by': 'Ordenar por',
    'Under 15 mins': 'Menos de 15 min',
    '15-30 mins': '15-30 min',
    'Over 30 mins': 'Más de 30 min',
    Vegetarian: 'Vegetariana',
    'High Protein': 'Alta en proteínas',
    Vegan: 'Vegana',
    'Gluten-Free': 'Sin gluten',
    Name: 'Nombre',
    'Total time': 'Tiempo total',
    '{count} recipes — Showing recipes for your current filters.':
      '{count} recetas — Resultados según los filtros actuales.',
    'No recipes match your search or filters.':
      'Ninguna receta coincide con la búsqueda o los filtros.',
    'Coming soon': 'Próximamente',
    'View Recipe': 'Ver receta',
    serving: 'porción',
    servings: 'porciones',
    ingredients: 'ingredientes',
    'prep step': 'paso de preparación',
    'prep steps': 'pasos de preparación',
    'Add to Plan': 'Añadir al plan',
    '← Back to Recipes': '← Volver a recetas',
    '04 — Recipe Details': '04 — DETALLES DE LA RECETA',
    Prep: 'Preparación',
    Cook: 'Cocción',
    Total: 'Total',
    Serves: 'Porciones',
    'Add to Meal Plan': 'Añadir al plan de comidas',
    "What you'll need": 'Lo que necesitas',
    'Adjust servings': 'Ajustar porciones',
    'Decrease servings': 'Reducir porciones',
    'Increase servings': 'Aumentar porciones',
    'Cooking Instructions': 'Instrucciones de cocina',
    'of {count} complete': 'de {count} completados',
    'Prep and Cook': 'Preparación y cocción',
    '{count} planned': '{count} planificadas',
    Settings: 'Configuración',
    'Choose your language, theme, and calendar preferences.':
      'Elige tu idioma, tema y preferencias del calendario.',
    Preferences: 'Preferencias',
    Language: 'Idioma',
    Font: 'Fuente',
    Default: 'Predeterminada',
    'Default (Open Sans)': 'Predeterminada (Open Sans)',
    'Pick the typeface used across the app.':
      'Elige la tipografía que se usará en la aplicación.',
    'Choose the language used throughout SmartPrep.':
      'Elige el idioma que se usará en SmartPrep.',
    'Customize your language, appearance, and calendar preferences.':
      'Personaliza tu idioma, apariencia y preferencias del calendario.',
    Appearance: 'Apariencia',
    'Choose light or dark mode for SmartPrep.':
      'Elige el modo claro u oscuro para SmartPrep.',
    'Light mode': 'Modo claro',
    'Dark mode': 'Modo oscuro',
    'Preference could not be saved: {error}':
      'No se pudo guardar la preferencia: {error}',
    'First day of the week': 'Primer día de la semana',
    'Used across your meal planner and weekly summaries.':
      'Se usa en el planificador de comidas y los resúmenes semanales.',
    Monday: 'Lunes',
    Sunday: 'Domingo',
    English: 'Inglés',
    Spanish: 'Español',
    German: 'Alemán',
    'Language preference could not be saved: {error}':
      'No se pudo guardar el idioma: {error}',
    'Font preference could not be saved: {error}':
      'No se pudo guardar la fuente: {error}',
    'Your planned meals': 'Tus comidas planificadas',
    'Ingredients from planned meals': 'Ingredientes de las comidas planificadas',
    'No planned meals yet. Add meals in the Meal Planner to build your grocery list.':
      'Aún no hay comidas planificadas. Añade comidas en el planificador para crear tu lista de compras.',
    'No ingredients listed for planned meals yet.':
      'Las comidas planificadas aún no tienen ingredientes.',
    'Add item':
      'Añadir artículo',
    'Add grocery item':
      'Añadir artículo',
    'Edit grocery item':
      'Editar artículo',
    'YOUR SHOPPING LIST':
      'TU LISTA DE COMPRAS',
    'Item name':
      'Nombre del artículo',
    'e.g. Paper towels':
      'p. ej. Toallas de papel',
    'e.g. 2 lb':
      'p. ej. 1 kg',
    'The aisle is picked automatically from the name. Once you mark it purchased, it is removed when the week ends.':
      'El pasillo se elige automáticamente según el nombre. Cuando lo marques como comprado, se quitará al terminar la semana.',
    'Please enter an item name.':
      'Escribe el nombre del artículo.',
    'Added by you':
      'Añadido por ti',
    'Edit {name}':
      'Editar {name}',
    'Delete {name}':
      'Eliminar {name}',
    'Remove “{name}” from your grocery list?':
      '¿Quitar “{name}” de tu lista de compras?',
    'Grocery item could not be saved: {error}':
      'No se pudo guardar el artículo: {error}',
    'Add meals in the Meal Planner, or add your own items with the Add item button.':
      'Añade comidas en el planificador o agrega tus propios artículos con el botón Añadir artículo.',
    'per serving':
      'por porción',
    'total':
      'en total',
    'Calories':
      'Calorías',
    'Calories per serving':
      'Calorías por porción',
    'Calories must be a nonnegative whole number.':
      'Las calorías deben ser un número entero no negativo.',
    'Ingredient amounts and the grocery list update to match.':
      'Las cantidades de ingredientes y la lista de compras se ajustan automáticamente.',
    '{servings} servings · {calories} kcal total':
      '{servings} porciones · {calories} kcal en total',
    '{calories} kcal / serving':
      '{calories} kcal / porción',
    'Servings & calories':
      'Porciones y calorías',
    'How many servings the ingredients above make.':
      'Cuántas porciones rinden los ingredientes de arriba.',
    'Estimate from ingredients':
      'Estimar con los ingredientes',
    'Couldn\'t recognize these ingredients. Enter calories yourself.':
      'No se reconocieron los ingredientes. Escribe las calorías tú mismo.',
    'Estimated from {matched} of {total} ingredients.':
      'Estimado con {matched} de {total} ingredientes.',
    'Not included: {names}.':
      'No incluidos: {names}.',
    'Calories must be a nonnegative number.':
      'Las calorías deben ser un número no negativo.',
    'Drag to move this meal':
      'Arrastra para mover esta comida',
    'Swap':
      'Intercambiar',
    'Meal could not be moved: {error}':
      'No se pudo mover la comida: {error}',
  },
  de: {
    'Plan. Shop. Prep.': 'Planen. Einkaufen. Vorbereiten.',
    'Main menu': 'Hauptmenü',
    'Main Menu': 'Hauptmenü',
    Dashboard: 'Übersicht',
    'Meal Planner': 'Essensplaner',
    Recipes: 'Rezepte',
    'Grocery List': 'Einkaufsliste',
    Settings: 'Einstellungen',
    'Good morning!': 'Guten Morgen!',
    'Good afternoon!': 'Guten Tag!',
    'Good evening!': 'Guten Abend!',
    'Good night!': 'Gute Nacht!',
    "Let's make this week easier.": 'Machen wir diese Woche einfacher.',
    'Plan your meals, organize your groceries, and stay on top of prep.':
      'Plane deine Mahlzeiten, organisiere deine Einkäufe und behalte die Vorbereitung im Blick.',
    'Plan a Meal': 'Mahlzeit planen',
    'Planned Meals': 'Geplante Mahlzeiten',
    'View meal plan': 'Essensplan ansehen',
    'Planned this week': 'Diese Woche geplant',
    'Grocery Progress': 'Einkaufsfortschritt',
    'Open grocery list': 'Einkaufsliste öffnen',
    'SMART GROCERY LIST': 'INTELLIGENTE EINKAUFSLISTE',
    'Keep track of the items you need to buy.':
      'Behalte die Artikel im Blick, die du einkaufen musst.',
    'Remove all purchased items?': 'Alle gekauften Artikel entfernen?',
    'Clear Purchased': 'Gekaufte entfernen',
    'Add Item': 'Artikel hinzufügen',
    'Recipe generation will be connected to the Meal Planner later.':
      'Die Rezeptgenerierung wird später mit dem Essensplaner verbunden.',
    'Regenerate from Plan': 'Aus Plan neu erstellen',
    'SHOPPING PROGRESS': 'EINKAUFSFORTSCHRITT',
    '{purchased} of {total} items purchased':
      '{purchased} von {total} Artikeln eingekauft',
    Purchased: 'Eingekauft',
    Remaining: 'Übrig',
    'Shop smarter with one organized list.':
      'Kaufe mit einer übersichtlichen Liste cleverer ein.',
    'Add your grocery items here. Later, planned recipes will automatically add their ingredients and combine duplicate items.':
      'Füge hier deine Einkaufsartikel hinzu. Später ergänzen geplante Rezepte automatisch ihre Zutaten und fassen doppelte Artikel zusammen.',
    'Grocery Items': 'Einkaufsartikel',
    // Grocery aisle categories
    Produce: 'Obst & Gemüse',
    'Meat & Seafood': 'Fleisch & Fisch',
    'Dairy & Eggs': 'Milchprodukte & Eier',
    Bakery: 'Backwaren',
    Pantry: 'Vorratskammer',
    'Spices & Seasoning': 'Gewürze & Würzmittel',
    Frozen: 'Tiefkühlware',
    Other: 'Sonstiges',
    '{category}, {purchased} of {total} purchased':
      '{category}, {purchased} von {total} gekauft',
    'Your grocery list is empty': 'Deine Einkaufsliste ist leer',
    'Add your first grocery item to get started.':
      'Füge deinen ersten Einkaufsartikel hinzu.',
    'Mark as not purchased': 'Als nicht eingekauft markieren',
    'Mark as purchased': 'Als eingekauft markieren',
    'To Buy': 'Noch zu kaufen',
    Undo: 'Rückgängig',
    'Planned Recipes': 'Geplante Rezepte',
    'Recipe ingredients will appear here when the Meal Planner is connected.':
      'Hier werden die Rezeptzutaten angezeigt, sobald der Essensplaner verbunden ist.',
    'Coming later': 'Demnächst',
    'Enter grocery item:': 'Einkaufsartikel eingeben:',
    'Enter quantity:': 'Menge eingeben:',
    'No groceries needed yet': 'Noch keine Einkäufe nötig',
    'Add meals in the Meal Planner to add their ingredients to this list.':
      'Füge Mahlzeiten im Essensplaner hinzu, um ihre Zutaten in diese Liste aufzunehmen.',
    'Shopping progress': 'Einkaufsfortschritt',
    'Needs more': 'Mehr benötigt',
    'To buy': 'Zu kaufen',
    'Needed for': 'Benötigt für',
    'Planned meals requiring {name}': 'Geplante Mahlzeiten, die {name} benötigen',
    'Mark {name} as purchased': '{name} als eingekauft markieren',
    'Mark {name} as not purchased': '{name} als nicht eingekauft markieren',
    "Add ingredients to this week's meals.": 'Füge Zutaten zu den Mahlzeiten dieser Woche hinzu.',
    'Everything is purchased': 'Alles ist eingekauft',
    item: 'Artikel',
    items: 'Artikel',
    'left to buy': 'noch zu kaufen',
    'of': 'von',
    purchased: 'eingekauft',
    'Grocery items purchased': 'Eingekaufte Artikel',
    'Prep Tasks': 'Vorbereitungsaufgaben',
    'Explore prep options': 'Vorbereitungsoptionen ansehen',
    'Coming Soon': 'Demnächst',
    'Cooking tasks will appear here.': 'Hier werden Kochaufgaben angezeigt.',
    'Recipes in your library': 'Rezepte in deiner Sammlung',
    'Browse recipes': 'Rezepte durchsuchen',
    'Meal Plan': 'Essensplan',
    'Coming Up This Week': 'Diese Woche',
    'View Full Plan': 'Gesamten Plan ansehen',
    'No meals planned yet.': 'Noch keine Mahlzeiten geplant.',
    'Your weekly plan will show up here once you add a meal.':
      'Dein Wochenplan wird hier angezeigt, sobald du eine Mahlzeit hinzufügst.',
    'Plan Your First Meal': 'Erste Mahlzeit planen',
    Today: 'Heute',
    'Weekly summary': 'Wochenübersicht',
    'Weekly meal calendar': 'Wöchentlicher Essenskalender',
    past: 'vergangen',
    'View Plan': 'Plan ansehen',
    'Nothing planned for today.': 'Für heute ist nichts geplant.',
    "Add a meal to today's plan to see its shopping and meals here.":
      'Füge dem heutigen Plan eine Mahlzeit hinzu, um hier Einkäufe und Mahlzeiten zu sehen.',
    'Grocery Shopping': 'Einkaufen',
    'View Recipe Steps': 'Rezeptschritte ansehen',
    'Cooking Steps': 'Kochschritte',
    'Click a step number to mark it complete.': 'Klicke auf die Schrittnummer, um den Schritt abzuhaken.',
    'Mark step {number} complete': 'Schritt {number} als erledigt markieren',
    'Mark step {number} incomplete': 'Schritt {number} als offen markieren',
    'Next Meal': 'Nächste Mahlzeit',
    'No upcoming meals planned.': 'Keine kommenden Mahlzeiten geplant.',
    'No recipe steps available for this meal yet.': 'Für dieses Gericht sind noch keine Rezeptschritte verfügbar.',
    "Today's meals don't list any ingredients yet.": 'Für heutige Mahlzeiten sind noch keine Zutaten eingetragen.',
    "Everything for today's meals is purchased.": 'Alles für die heutigen Mahlzeiten ist eingekauft.',
    'More needed: {quantity} for the week': 'Zusätzlich benötigt: {quantity} für diese Woche',
    '{quantity} needed this week': '{quantity} wird diese Woche benötigt',
    'No tasks yet! Add your first task above.': 'Noch keine Aufgaben! Füge oben deine erste Aufgabe hinzu.',
    'No {filter} tasks.': 'Keine {filter} Aufgaben.',
    'No active tasks.': 'Keine offenen Aufgaben.',
    'No completed tasks.': 'Keine erledigten Aufgaben.',
    'Filter tasks by status': 'Aufgaben nach Status filtern',
    All: 'Alle',
    Active: 'Offen',
    Completed: 'Erledigt',
    'Edit Task': 'Aufgabe bearbeiten',
    'Add Task': 'Aufgabe hinzufügen',
    Title: 'Titel',
    Description: 'Beschreibung',
    'Due Date': 'Fälligkeitsdatum',
    Priority: 'Priorität',
    Low: 'Niedrig',
    Medium: 'Mittel',
    High: 'Hoch',
    'Task Type': 'Aufgabentyp',
    General: 'Allgemein',
    Cooking: 'Kochen',
    'Update Task': 'Aufgabe aktualisieren',
    Cancel: 'Abbrechen',
    'Title is required.': 'Ein Titel ist erforderlich.',
    'Due:': 'Fällig:',
    None: 'Keine',
    Type: 'Typ',
    Incomplete: 'Unerledigt',
    'Mark Incomplete': 'Als unerledigt markieren',
    'Mark Complete': 'Als erledigt markieren',
    Edit: 'Bearbeiten',
    Delete: 'Löschen',
    Remove: 'Entfernen',
    '02 — WEEKLY PLAN': '02 — WOCHENPLAN',
    'Build a weekly plan that works for you.': 'Erstelle einen Wochenplan, der zu dir passt.',
    'Saved meals could not be loaded: {error}': 'Gespeicherte Mahlzeiten konnten nicht geladen werden: {error}',
    'Add Meal': 'Mahlzeit hinzufügen',
    'Change week': 'Woche wechseln',
    'Previous week': 'Vorherige Woche',
    'Next week': 'Nächste Woche',
    'CHANGE WEEK': 'WOCHE WECHSELN',
    'Choose any date in the week': 'Wähle ein beliebiges Datum dieser Woche',
    meal: 'Mahlzeit',
    meals: 'Mahlzeiten',
    planned: 'geplant',
    Breakfast: 'Frühstück',
    Lunch: 'Mittagessen',
    Dinner: 'Abendessen',
    Snack: 'Snack',
    'Add meal': 'Mahlzeit hinzufügen',
    'Add {category} for {weekday}, {date}': '{category} für {weekday}, {date} hinzufügen',
    'REMOVE FROM YOUR PLAN': 'AUS DEINEM PLAN ENTFERNEN',
    'Remove this meal?': 'Diese Mahlzeit entfernen?',
    '“{name}” will be removed from your weekly plan.':
      '„{name}“ wird aus deinem Wochenplan entfernt.',
    'Keep Meal': 'Mahlzeit behalten',
    'Remove Meal': 'Mahlzeit entfernen',
    'UPDATE YOUR PLAN': 'DEINEN PLAN AKTUALISIEREN',
    'PLAN A MEAL': 'MAHLZEIT PLANEN',
    'Edit Meal': 'Mahlzeit bearbeiten',
    'Close dialog': 'Dialog schließen',
    'Meal preview': 'Vorschau der Mahlzeit',
    'Ingredient {number}': 'Zutat {number}',
    'Quantity for ingredient {number}': 'Menge für Zutat {number}',
    'Remove ingredient {number}': 'Zutat {number} entfernen',
    'Choose a recipe': 'Rezept auswählen',
    'Custom meal': 'Eigene Mahlzeit',
    'No recipes available yet': 'Noch keine Rezepte verfügbar',
    'Selecting a recipe fills in its name, ingredients, prep time, and image.':
      'Bei der Rezeptauswahl werden Name, Zutaten, Vorbereitungszeit und Bild übernommen.',
    'Meal name': 'Name der Mahlzeit',
    'e.g. Roasted vegetable bowl': 'z. B. geröstete Gemüse-Bowl',
    'Calendar date': 'Kalenderdatum',
    'Meal category': 'Mahlzeitenkategorie',
    'Choose a category': 'Wähle eine Kategorie',
    Ingredients: 'Zutaten',
    'Add an ingredient name and an optional quantity.':
      'Füge einen Zutatenname und optional eine Menge hinzu.',
    Ingredient: 'Zutat',
    'Quantity (optional)': 'Menge (optional)',
    'Add ingredient': 'Zutat hinzufügen',
    'Preparation time': 'Zubereitungszeit',
    'Food image': 'Mahlzeitenbild',
    'Choose file': 'Datei auswählen',
    'No file selected': 'Keine Datei ausgewählt',
    '(optional)': '(optional)',
    min: 'Min.',
    'Remove image': 'Bild entfernen',
    'already contains “{name}”. Edit the existing meal or choose another slot.':
      'enthält bereits „{name}“. Bearbeite die Mahlzeit oder wähle einen anderen Zeitraum.',
    '{category} on {date} already contains “{name}”. Edit the existing meal or choose another slot.':
      'Am {date} gibt es zum {category} bereits „{name}“. Bearbeite die Mahlzeit oder wähle einen anderen Zeitraum.',
    'Edit existing meal': 'Vorhandene Mahlzeit bearbeiten',
    'Meal name is required.': 'Der Name der Mahlzeit ist erforderlich.',
    'Choose a calendar date.': 'Wähle ein Kalenderdatum.',
    'Choose a meal category.': 'Wähle eine Mahlzeitenkategorie.',
    'Preparation time must be a nonnegative number of minutes.':
      'Die Zubereitungszeit muss eine Zahl größer oder gleich null sein.',
    'Choose an image file.': 'Wähle eine Bilddatei aus.',
    'The selected image could not be read.': 'Das ausgewählte Bild konnte nicht gelesen werden.',
    'Save Changes': 'Änderungen speichern',
    'Save Meal': 'Mahlzeit speichern',
    'Meal could not be saved: {error}': 'Mahlzeit konnte nicht gespeichert werden: {error}',
    'Meal could not be removed: {error}': 'Mahlzeit konnte nicht entfernt werden: {error}',
    'Meal data could not be saved because its format is invalid.':
      'Die Mahlzeit konnte wegen eines ungültigen Formats nicht gespeichert werden.',
    'Are you sure you want to delete this task?': 'Möchtest du diese Aufgabe wirklich löschen?',
    '03 — Recipe Library': '03 — REZEPTSAMMLUNG',
    'Find something delicious to make.': 'Finde etwas Leckeres zum Kochen.',
    'Add Recipe': 'Rezept hinzufügen',
    'Select recipe': 'Rezept auswählen',
    'Cancel selection': 'Auswahl abbrechen',
    'Select a recipe for your meal. It will be added to the selected day and meal category.':
      'Wähle ein Rezept für deine Mahlzeit. Es wird dem ausgewählten Tag und der Mahlzeitenkategorie hinzugefügt.',
    'CREATE A RECIPE': 'REZEPT ERSTELLEN',
    'Recipe name': 'Rezeptname',
    'Recipe name is required.': 'Der Rezeptname ist erforderlich.',
    'Meal category is required.': 'Die Mahlzeitenkategorie ist erforderlich.',
    'Ingredients are required.': 'Zutaten sind erforderlich.',
    'Add an ingredient name and a quantity.': 'Gib für jede Zutat den Namen und die Menge ein.',
    Quantity: 'Menge',
    'Cooking instructions': 'Kochanleitung',
    'Cooking instructions are required.': 'Die Kochanleitung ist erforderlich.',
    'Enter each instruction on a separate line.': 'Gib jeden Schritt in einer eigenen Zeile ein.',
    'Preparation time is required.': 'Die Vorbereitungszeit ist erforderlich.',
    'Cook time': 'Kochzeit',
    'Cook time is required.': 'Die Kochzeit ist erforderlich.',
    'Time must be a nonnegative whole number.': 'Die Zeit muss eine nichtnegative ganze Zahl sein.',
    Servings: 'Portionen',
    'Servings is required.': 'Die Anzahl der Portionen ist erforderlich.',
    'Servings must be a positive whole number.': 'Die Portionen müssen eine positive ganze Zahl sein.',
    'Food image is required.': 'Ein Bild des Gerichts ist erforderlich.',
    'Dietary tags': 'Ernährungstags',
    'Select any that apply.': 'Wähle passende Angaben aus.',
    'Save Recipe': 'Rezept speichern',
    'Saved recipes could not be loaded: {error}':
      'Gespeicherte Rezepte konnten nicht geladen werden: {error}',
    'Recipe could not be saved: {error}': 'Rezept konnte nicht gespeichert werden: {error}',
    'Unknown error': 'Unbekannter Fehler',
    'Selected recipe could not be found.':
      'Das ausgewählte Rezept wurde nicht gefunden.',
    'Search and filter recipes': 'Rezepte suchen und filtern',
    'Search recipes': 'Rezepte suchen',
    'Search recipes or ingredients...': 'Rezepte oder Zutaten suchen ...',
    'Meal type': 'Mahlzeitentyp',
    'Prep time': 'Vorbereitungszeit',
    Dietary: 'Ernährungsweise',
    'Sort by': 'Sortieren nach',
    'Under 15 mins': 'Unter 15 Min.',
    '15-30 mins': '15–30 Min.',
    'Over 30 mins': 'Über 30 Min.',
    Vegetarian: 'Vegetarisch',
    'High Protein': 'Proteinreich',
    Vegan: 'Vegan',
    'Gluten-Free': 'Glutenfrei',
    Name: 'Name',
    'Total time': 'Gesamtzeit',
    '{count} recipes — Showing recipes for your current filters.':
      '{count} Rezepte — Ergebnisse für deine aktuellen Filter.',
    'No recipes match your search or filters.':
      'Keine Rezepte entsprechen deiner Suche oder den Filtern.',
    'Coming soon': 'Demnächst',
    'View Recipe': 'Rezept ansehen',
    serving: 'Portion',
    servings: 'Portionen',
    ingredients: 'Zutaten',
    'prep step': 'Vorbereitungsschritt',
    'prep steps': 'Vorbereitungsschritte',
    'Add to Plan': 'Zum Plan hinzufügen',
    '← Back to Recipes': '← Zurück zu den Rezepten',
    '04 — Recipe Details': '04 — REZEPTDETAILS',
    Prep: 'Vorbereitung',
    Cook: 'Kochen',
    Total: 'Gesamt',
    Serves: 'Portionen',
    'Add to Meal Plan': 'Zum Essensplan hinzufügen',
    "What you'll need": 'Das benötigst du',
    'Adjust servings': 'Portionen anpassen',
    'Decrease servings': 'Portionen verringern',
    'Increase servings': 'Portionen erhöhen',
    'Cooking Instructions': 'Kochanleitung',
    'of {count} complete': 'von {count} erledigt',
    'Prep and Cook': 'Vorbereitung und Kochen',
    '{count} planned': '{count} geplant',
    'Choose your language, theme, and calendar preferences.':
      'Wähle Sprache, Design und Kalendereinstellungen.',
    Preferences: 'Einstellungen',
    Language: 'Sprache',
    Font: 'Schriftart',
    Default: 'Standard',
    'Default (Open Sans)': 'Standard (Open Sans)',
    'Pick the typeface used across the app.':
      'Wähle die Schriftart für die gesamte App.',
    'Choose the language used throughout SmartPrep.':
      'Wähle die Sprache für SmartPrep.',
    'Customize your language, appearance, and calendar preferences.':
      'Passe Sprache, Darstellung und Kalendereinstellungen an.',
    Appearance: 'Darstellung',
    'Choose light or dark mode for SmartPrep.':
      'Wähle den hellen oder dunklen Modus für SmartPrep.',
    'Light mode': 'Heller Modus',
    'Dark mode': 'Dunkler Modus',
    'Preference could not be saved: {error}':
      'Einstellung konnte nicht gespeichert werden: {error}',
    'First day of the week': 'Erster Wochentag',
    'Used across your meal planner and weekly summaries.':
      'Wird im Essensplaner und in Wochenübersichten verwendet.',
    Monday: 'Montag',
    Sunday: 'Sonntag',
    English: 'Englisch',
    Spanish: 'Spanisch',
    German: 'Deutsch',
    'Language preference could not be saved: {error}':
      'Spracheinstellung konnte nicht gespeichert werden: {error}',
    'Font preference could not be saved: {error}':
      'Schrifteinstellung konnte nicht gespeichert werden: {error}',
    'Your planned meals': 'Deine geplanten Mahlzeiten',
    'Ingredients from planned meals': 'Zutaten aus geplanten Mahlzeiten',
    'No planned meals yet. Add meals in the Meal Planner to build your grocery list.':
      'Noch keine Mahlzeiten geplant. Füge im Essensplaner Mahlzeiten hinzu, um deine Einkaufsliste zu erstellen.',
    'No ingredients listed for planned meals yet.':
      'Für geplante Mahlzeiten sind noch keine Zutaten eingetragen.',
    'Add item':
      'Artikel hinzufügen',
    'Add grocery item':
      'Artikel hinzufügen',
    'Edit grocery item':
      'Artikel bearbeiten',
    'YOUR SHOPPING LIST':
      'DEINE EINKAUFSLISTE',
    'Item name':
      'Artikelname',
    'e.g. Paper towels':
      'z. B. Küchenrolle',
    'e.g. 2 lb':
      'z. B. 1 kg',
    'The aisle is picked automatically from the name. Once you mark it purchased, it is removed when the week ends.':
      'Der Gang wird anhand des Namens automatisch gewählt. Sobald du ihn als gekauft markierst, wird er am Ende der Woche entfernt.',
    'Please enter an item name.':
      'Bitte gib einen Artikelnamen ein.',
    'Added by you':
      'Von dir hinzugefügt',
    'Edit {name}':
      '{name} bearbeiten',
    'Delete {name}':
      '{name} löschen',
    'Remove “{name}” from your grocery list?':
      '„{name}“ von deiner Einkaufsliste entfernen?',
    'Grocery item could not be saved: {error}':
      'Artikel konnte nicht gespeichert werden: {error}',
    'Add meals in the Meal Planner, or add your own items with the Add item button.':
      'Füge im Essensplaner Mahlzeiten hinzu oder ergänze eigene Artikel über „Artikel hinzufügen“.',
    'per serving':
      'pro Portion',
    'total':
      'gesamt',
    'Calories':
      'Kalorien',
    'Calories per serving':
      'Kalorien pro Portion',
    'Calories must be a nonnegative whole number.':
      'Kalorien müssen eine nichtnegative ganze Zahl sein.',
    'Ingredient amounts and the grocery list update to match.':
      'Zutatenmengen und Einkaufsliste werden automatisch angepasst.',
    '{servings} servings · {calories} kcal total':
      '{servings} Portionen · {calories} kcal gesamt',
    '{calories} kcal / serving':
      '{calories} kcal / Portion',
    'Servings & calories':
      'Portionen & Kalorien',
    'How many servings the ingredients above make.':
      'Wie viele Portionen die Zutaten oben ergeben.',
    'Estimate from ingredients':
      'Aus Zutaten schätzen',
    'Couldn\'t recognize these ingredients. Enter calories yourself.':
      'Die Zutaten wurden nicht erkannt. Bitte gib die Kalorien selbst ein.',
    'Estimated from {matched} of {total} ingredients.':
      'Geschätzt aus {matched} von {total} Zutaten.',
    'Not included: {names}.':
      'Nicht berücksichtigt: {names}.',
    'Calories must be a nonnegative number.':
      'Kalorien müssen eine nichtnegative Zahl sein.',
    'Drag to move this meal':
      'Ziehen, um diese Mahlzeit zu verschieben',
    'Swap':
      'Tauschen',
    'Meal could not be moved: {error}':
      'Mahlzeit konnte nicht verschoben werden: {error}',
  },
};

/**
 * Looks up `key` for `language`, falling back to the key (the English text)
 * when the language or the entry is missing, then replaces every `{name}`
 * placeholder with `values.name`.
 */
export function translate(language, key, values = {}) {
  let message = translations[language]?.[key] ?? key;
  for (const [name, value] of Object.entries(values)) {
    message = message.replaceAll(`{${name}}`, String(value));
  }
  return message;
}
