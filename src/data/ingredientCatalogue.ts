import { CatalogueItem, IngredientCategory, IngredientUnit } from '../types/inventory';

type RawTuple = [
  string,
  IngredientCategory,
  IngredientUnit,
  number,
  number,
  string,
  string,
  string?,
];

const RAW_ITEMS: RawTuple[] = [
  // VEGETABLES
  ['Tomatoes', 'Vegetables', 'kg', 6, 5, 'Cooler 4–7°C, stem down', 'Sauce bases, salads, and Indian gravies', '/src/assets/images/scan_sample_produce_1796358666213.jpg'],
  ['Onions', 'Vegetables', 'kg', 10, 21, 'Dry ventilated pantry rack', 'Essential aromatic mirepoix & masala base'],
  ['Potatoes', 'Vegetables', 'kg', 12, 25, 'Cool dark dry bin', 'Mashed purées, roasting, and curries'],
  ['Carrots', 'Vegetables', 'kg', 5, 14, 'Perforated chiller drawer', 'Stocks, glazed sides, and salads', '/src/assets/images/scan_sample_produce_1796358666213.jpg'],
  ['Broccoli', 'Vegetables', 'kg', 4, 6, 'Crisper chiller 2°C', 'Charred florets, stir-fries, and sides'],
  ['Cauliflower', 'Vegetables', 'kg', 4, 7, 'High-humidity cooler', 'Roasting, purées, and tandoori prep'],
  ['Spinach', 'Vegetables', 'kg', 3, 4, 'Washed, paper-lined chiller bin', 'Palak paneer, sautés, and omelettes', '/src/assets/images/cat_vegetables_fresh_1796358667258.jpg'],
  ['Lettuce', 'Vegetables', 'pieces', 10, 5, 'Crisp cold tray 2°C', 'Caesar salads and cold buffet garnishes', '/src/assets/images/cat_vegetables_fresh_1796358667258.jpg'],
  ['Cabbage', 'Vegetables', 'kg', 5, 14, 'Chiller rack', 'Spring rolls, slaws, and Asian stir-fries'],
  ['Cucumber', 'Vegetables', 'kg', 4, 7, 'Mild chiller 7°C', 'Raita, sushi rolls, and chilled salads'],
  ['Capsicum', 'Vegetables', 'kg', 4, 8, 'Dry chiller bin', 'Hakka noodles, pizza toppings, and grills'],
  ['Mushrooms', 'Vegetables', 'kg', 3, 4, 'Breathable paper bag in chiller', 'Risotto, velouté soup, and sautés'],
  ['Green Beans', 'Vegetables', 'kg', 3, 6, 'Chiller drawer', 'Blanched sides, curries, and stir-fries'],
  ['Peas', 'Vegetables', 'kg', 4, 10, 'Chilled or frozen compartment', 'Biryani, fried rice, and Indian mains'],
  ['Beetroot', 'Vegetables', 'kg', 3, 18, 'Cool root cellar bin', 'Roasted salads and fine-dining reductions'],
  ['Zucchini', 'Vegetables', 'kg', 4, 7, 'Cooler shelf', 'Grilled Mediterranean platters'],
  ['Brinjal', 'Vegetables', 'kg', 3, 6, 'Cool dry shelf 10°C', 'Roasted baingan, curries, and ratatouille'],
  ['Okra', 'Vegetables', 'kg', 2, 4, 'Dry breathable container', 'Crispy bhindi and regional mains'],
  ['Pumpkin', 'Vegetables', 'kg', 5, 25, 'Dry cool pantry', 'Velvety soups and seasonal purées'],
  ['Sweet Potato', 'Vegetables', 'kg', 4, 20, 'Cool dry storage', 'Roasted accompaniments and mash'],
  ['Garlic', 'Vegetables', 'kg', 2, 30, 'Ventilated dry basket', 'Foundational aromatic across all cuisines'],
  ['Ginger', 'Vegetables', 'kg', 2, 18, 'Chiller crisper', 'Indian curries, Asian broths, and teas'],
  ['Asparagus', 'Vegetables', 'kg', 2, 4, 'Upright in shallow chilled water', 'Five-star grilled mains and garnishes'],

  // FRUITS
  ['Apples', 'Fruits', 'kg', 6, 18, 'Cold storage 2–4°C', 'Fruit tarts, breakfast bowls, and juices'],
  ['Bananas', 'Fruits', 'kg', 5, 5, 'Ambient rack 14–16°C', 'Smoothies, pancakes, and pastry batters'],
  ['Mangoes', 'Fruits', 'kg', 5, 6, 'Ambient until ripe, then chill', 'Lassi, fruit tarts, and sorbets'],
  ['Oranges', 'Fruits', 'kg', 6, 14, 'Cooler drawer', 'Fresh-pressed breakfast juice and reductions'],
  ['Grapes', 'Fruits', 'kg', 4, 7, 'Unwashed in perforated cooler box', 'Cheese boards and breakfast fruit bowls'],
  ['Strawberries', 'Fruits', 'kg', 3, 3, 'Single layer dry paper-lined tray', 'Patisserie tarts, waffles, and plating', '/src/assets/images/cuisine_dessert_patisserie_1796359082807.jpg'],
  ['Blueberries', 'Fruits', 'kg', 2, 5, 'Dry ventilated punnets in cooler', 'Pancakes, cheesecake garnish, and smoothies'],
  ['Pineapple', 'Fruits', 'pieces', 6, 6, 'Cool counter / chilled after cut', 'Breakfast buffet and tropical glazes'],
  ['Watermelon', 'Fruits', 'pieces', 4, 8, 'Cool pantry, wrap tightly once cut', 'Chilled breakfast platters and mocktails'],
  ['Papaya', 'Fruits', 'pieces', 4, 6, 'Ripen ambient, chill when soft', 'Morning fruit buffet'],
  ['Kiwi', 'Fruits', 'kg', 2, 10, 'Cooler shelf', 'Fruit tarts and vitamin bowls'],
  ['Avocado', 'Fruits', 'pieces', 12, 5, 'Ripen ambient, hold chilled at peak', 'Sushi rolls, salads, and brunch toast'],
  ['Pomegranate', 'Fruits', 'kg', 3, 14, 'Cold room', 'Jewel garnish for Indian & Continental plates'],
  ['Lemons', 'Fruits', 'kg', 4, 14, 'Chiller drawer', 'Citrus dressings, seafood finishing, and bar'],

  // DAIRY & CHEESE
  ['Milk', 'Dairy & Cheese', 'litres', 12, 5, 'Walk-in dairy chiller 2–3°C', 'Cappuccino, sauces, desserts, and baking', '/src/assets/images/scan_sample_pantry_1796358666691.jpg'],
  ['Cream', 'Dairy & Cheese', 'litres', 6, 7, 'Walk-in dairy chiller 2°C', 'Dal makhani, Alfredo, mousse, and soups'],
  ['Butter', 'Dairy & Cheese', 'kg', 5, 25, 'Cold dairy rack', 'French pastry, steaks, and makhani gravies', '/src/assets/images/scan_sample_pantry_1796358666691.jpg'],
  ['Ghee', 'Dairy & Cheese', 'litres', 4, 120, 'Sealed ambient dry shelf', 'Royal Indian biryani and tempering'],
  ['Curd', 'Dairy & Cheese', 'kg', 5, 6, 'Dairy cooler', 'Tandoori marinades and raita'],
  ['Yogurt', 'Dairy & Cheese', 'kg', 4, 8, 'Dairy cooler', 'Breakfast parfaits, smoothies, and marinades'],
  ['Paneer', 'Dairy & Cheese', 'kg', 5, 5, 'Submerged in chilled water, change daily', 'Paneer butter masala, palak paneer, chilli paneer'],
  ['Mozzarella', 'Dairy & Cheese', 'kg', 4, 12, 'Chiller 2–4°C', 'Margherita pizza and baked pasta'],
  ['Cheddar', 'Dairy & Cheese', 'kg', 3, 30, 'Wrapped in parchment inside chiller', 'Omelettes, gratins, and burgers'],
  ['Parmesan', 'Dairy & Cheese', 'kg', 2, 60, 'Wrapped airtight in cheese drawer', 'Risotto, Alfredo, Carbonara, and Caesar salad'],
  ['Cream Cheese', 'Dairy & Cheese', 'kg', 3, 14, 'Chiller shelf', 'New York cheesecake and frostings'],
  ['Eggs', 'Dairy & Cheese', 'pieces', 60, 18, 'Cooler egg tray', 'Omelettes, French toast, tiramisu, and baking', '/src/assets/images/scan_sample_pantry_1796358666691.jpg'],

  // MEAT & POULTRY
  ['Chicken Breast', 'Meat & Poultry', 'kg', 8, 3, 'Dedicated meat chiller 0–2°C', 'Grilled chicken, Caesar salad, and Alfredo'],
  ['Chicken Wings', 'Meat & Poultry', 'kg', 6, 3, 'Meat chiller 0–2°C', 'Appetizers and glazes'],
  ['Chicken Thighs', 'Meat & Poultry', 'kg', 8, 3, 'Meat chiller 0–2°C', 'Butter chicken and Hyderabadi biryani'],
  ['Mutton', 'Meat & Poultry', 'kg', 6, 3, 'Meat chiller 0–2°C', 'Slow-cooked Indian curries and dum biryani'],
  ['Lamb', 'Meat & Poultry', 'kg', 5, 4, 'Vacuum sealed 0–2°C', 'Fine-dining racks and roasts'],
  ['Beef', 'Meat & Poultry', 'kg', 6, 4, 'Vacuum aged chiller 0–2°C', 'Bibimbap, lasagna ragù, and steaks'],
  ['Duck', 'Meat & Poultry', 'kg', 3, 3, 'Poultry chiller 0–2°C', 'Pan-seared breast for tasting menus'],
  ['Turkey', 'Meat & Poultry', 'kg', 4, 3, 'Poultry chiller 0–2°C', 'Club sandwiches and festive roasts'],

  // SEAFOOD
  ['Salmon', 'Seafood', 'kg', 5, 2, 'Crushed ice tray 0–1°C', 'Sushi nigiri, baked fish, and seared fillets'],
  ['Tuna', 'Seafood', 'kg', 4, 2, 'Crushed ice tray 0–1°C', 'Sushi sashimi and seared steaks'],
  ['Prawns', 'Seafood', 'kg', 5, 2, 'Ice bed chiller 0–1°C', 'Asian stir-fries, pasta, and grills'],
  ['Shrimp', 'Seafood', 'kg', 4, 2, 'Ice bed chiller 0–1°C', 'Ramen toppings and appetizers'],
  ['Crab', 'Seafood', 'kg', 3, 2, 'Live tank or ice bed 0–1°C', 'Bisques and coastal specialties'],
  ['Lobster', 'Seafood', 'pieces', 4, 2, 'Live tank or chilled ice pack', 'Five-star signature plated mains'],
  ['Squid', 'Seafood', 'kg', 3, 2, 'Ice bed chiller', 'Calamari and seafood grills'],
  ['Mussels', 'Seafood', 'kg', 3, 2, 'Breathable cloth over ice', 'White wine or garlic herb broth'],

  // GRAINS & PULSES
  ['Basmati Rice', 'Grains & Pulses', 'kg', 15, 180, 'Airtight dry pantry bin', 'Hyderabadi biryani and steamed sides', '/src/assets/images/cat_spices_grains_1796358667451.jpg'],
  ['Brown Rice', 'Grains & Pulses', 'kg', 8, 120, 'Airtight cool dry shelf', 'Health bowls and continental sides'],
  ['Wheat', 'Grains & Pulses', 'kg', 12, 150, 'Dry sealed grain bin', 'Rotis, breads, and hearth loaves'],
  ['Oats', 'Grains & Pulses', 'kg', 5, 180, 'Dry shelf', 'Breakfast porridge and healthy bakes'],
  ['Quinoa', 'Grains & Pulses', 'kg', 4, 180, 'Airtight dry container', 'Gourmet salads and grain bowls'],
  ['Ragi', 'Grains & Pulses', 'kg', 4, 150, 'Dry pantry bin', 'Artisan dosas and nutritious breakfast'],
  ['Jowar', 'Grains & Pulses', 'kg', 4, 150, 'Dry pantry bin', 'Regional flatbreads and gluten-free prep'],
  ['Lentils', 'Grains & Pulses', 'kg', 8, 240, 'Sealed dry jar', 'Sambar, dal makhani, and soups', '/src/assets/images/scan_sample_pantry_1796358666691.jpg'],
  ['Chickpeas', 'Grains & Pulses', 'kg', 6, 240, 'Sealed dry jar', 'Hummus, salads, and curries', '/src/assets/images/cat_spices_grains_1796358667451.jpg'],
  ['Kidney Beans', 'Grains & Pulses', 'kg', 5, 240, 'Sealed dry bin', 'Rajma and hearty stews'],
  ['Black Beans', 'Grains & Pulses', 'kg', 5, 240, 'Sealed dry bin', 'Bowls and Mexican-inspired dishes'],

  // BAKERY
  ['Bread', 'Bakery', 'pieces', 12, 4, 'Cool dry bread box', 'French toast, bruschetta, and breakfast'],
  ['Burger Buns', 'Bakery', 'pieces', 24, 4, 'Sealed bakery rack', 'Gourmet sliders and burgers'],
  ['Pizza Bases', 'Bakery', 'pieces', 15, 5, 'Chilled dough tray', 'Margherita and artisan flatbreads'],
  ['Croissants', 'Bakery', 'pieces', 20, 2, 'Pastry display / freeze unbaked', 'Luxury breakfast buffet'],
  ['Baguettes', 'Bakery', 'pieces', 10, 2, 'Paper sleeve ambient rack', 'Bruschetta and soup service'],
  ['Tortillas', 'Bakery', 'pieces', 24, 10, 'Sealed dry/chilled sleeve', 'Wraps and quesadillas'],
  ['Puff Pastry', 'Bakery', 'kg', 4, 30, 'Freezer -18°C', 'Fruit tarts, vol-au-vents, and pies'],
  ['Cake Flour', 'Bakery', 'kg', 10, 180, 'Dry baking pantry', 'Chocolate lava cake, brownies, and pancakes'],

  // SPICES & HERBS
  ['Turmeric', 'Spices & Herbs', 'grams', 500, 300, 'Dark airtight spice jar', 'Indian curries, rice, and marinades', '/src/assets/images/cat_spices_grains_1796358667451.jpg'],
  ['Chilli Powder', 'Spices & Herbs', 'grams', 500, 270, 'Dark airtight spice jar', 'Kashmiri colour and spiced gravies'],
  ['Black Pepper', 'Spices & Herbs', 'grams', 400, 360, 'Airtight grinder jar', 'Carbonara, steaks, and finishing', '/src/assets/images/cat_spices_grains_1796358667451.jpg'],
  ['Cumin', 'Spices & Herbs', 'grams', 500, 300, 'Airtight spice container', 'Tempering, biryanis, and roasted veg'],
  ['Coriander', 'Spices & Herbs', 'grams', 500, 240, 'Dry spice jar / fresh bunches chilled', 'Indian curries and fresh garnish'],
  ['Cinnamon', 'Spices & Herbs', 'grams', 300, 365, 'Airtight spice tin', 'Biryani aromatics and French toast'],
  ['Cardamom', 'Spices & Herbs', 'grams', 250, 365, 'Airtight glass jar', 'Royal biryanis, kheer, and chai'],
  ['Cloves', 'Spices & Herbs', 'grams', 200, 365, 'Airtight spice jar', 'Whole garam masala and stocks'],
  ['Basil', 'Spices & Herbs', 'grams', 250, 5, 'Wrapped in damp cloth, mild chill', 'Margherita pizza, pesto, and Thai curry'],
  ['Oregano', 'Spices & Herbs', 'grams', 300, 240, 'Dry spice shelf', 'Italian sauces, pizza, and grills'],
  ['Thyme', 'Spices & Herbs', 'grams', 200, 7, 'Chiller herb box', 'Mushroom risotto and roasted chicken'],
  ['Rosemary', 'Spices & Herbs', 'grams', 200, 10, 'Chiller herb box', 'Steaks, lamb, and focaccia'],
  ['Parsley', 'Spices & Herbs', 'grams', 250, 6, 'Stems in chilled water', 'Continental plating and gremolata'],

  // SAUCES & CONDIMENTS
  ['Tomato Sauce', 'Sauces & Condiments', 'litres', 6, 45, 'Cool pantry, chill after opening', 'Pizza base, lasagna, and pasta'],
  ['Soy Sauce', 'Sauces & Condiments', 'litres', 4, 365, 'Cool pantry shelf', 'Fried rice, hakka noodles, and ramen'],
  ['Oyster Sauce', 'Sauces & Condiments', 'litres', 3, 180, 'Chiller after opening', 'Asian glazes and stir-fries'],
  ['Mayonnaise', 'Sauces & Condiments', 'litres', 4, 60, 'Chiller after opening', 'Caesar dressings and gourmet sandwiches'],
  ['Mustard', 'Sauces & Condiments', 'litres', 2, 180, 'Chiller after opening', 'Vinaigrettes and Continental glazes'],
  ['Pesto', 'Sauces & Condiments', 'litres', 2, 14, 'Chiller sealed under oil layer', 'Pasta, bruschetta, and grilled veg'],
  ['Vinegar', 'Sauces & Condiments', 'litres', 4, 365, 'Cool pantry shelf', 'Dressings, reductions, and sushi rice'],
  ['Chilli Sauce', 'Sauces & Condiments', 'litres', 3, 180, 'Cool pantry / chiller', 'Chilli paneer and Asian dips'],
  ['Coconut Milk', 'Sauces & Condiments', 'litres', 5, 180, 'Pantry cans, chill opened portion', 'Thai green curry and coastal stews'],

  // NUTS & DRIED FRUITS
  ['Almonds', 'Nuts & Dried Fruits', 'kg', 2, 180, 'Airtight cool pantry', 'Biryani garnish, tarts, and smoothies'],
  ['Cashews', 'Nuts & Dried Fruits', 'kg', 3, 150, 'Airtight cool pantry', 'Silky Indian makhani & malai kofta gravies'],
  ['Walnuts', 'Nuts & Dried Fruits', 'kg', 2, 150, 'Chilled airtight container', 'Brownies, salads, and patisserie'],
  ['Pistachios', 'Nuts & Dried Fruits', 'kg', 1.5, 180, 'Airtight dry jar', 'Fine-dining desserts and crusted meats'],
  ['Raisins', 'Nuts & Dried Fruits', 'kg', 2, 240, 'Sealed pantry jar', 'Royal biryanis and bakery bakes'],
  ['Dates', 'Nuts & Dried Fruits', 'kg', 2, 180, 'Cool dry jar', 'Breakfast platters and sticky puddings'],
  ['Figs', 'Nuts & Dried Fruits', 'kg', 1.5, 150, 'Cool dry jar', 'Cheese pairings and luxury tarts'],
];

export const HOTEL_INGREDIENT_CATALOGUE: CatalogueItem[] = RAW_ITEMS.map(
  (
    [
      name,
      category,
      defaultUnit,
      defaultMinStock,
      typicalShelfLifeDays,
      storageTip,
      culinaryNote,
      imageUrl,
    ],
    index
  ) => ({
    id: `cat_${index + 1}_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    name,
    category,
    defaultUnit,
    defaultMinStock,
    typicalShelfLifeDays,
    storageTip,
    culinaryNote,
    imageUrl,
  })
);
