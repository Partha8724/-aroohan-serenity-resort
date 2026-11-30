// lib/partyMenu.ts
// Wedding & party menus, typed from the resort's menu PDFs (Nov 2026).
// v: true = vegetarian, false = non-vegetarian. Edit names/descriptions here.
export type MenuItem = { n: string; d: string; v: boolean };
export type MenuCategory = { title: string; note?: string; items: MenuItem[] };

export const MENU_PDFS = {
  vegNonVeg: "/menus/aroohan-wedding-party-menu-veg-non-veg.pdf",
  pureVeg: "/menus/aroohan-wedding-party-menu-pure-veg.pdf",
};

export const PARTY_MENUS: { vegNonVeg: MenuCategory[]; pureVeg: MenuCategory[] } = {
 "vegNonVeg": [
  {
   "title": "Beverages",
   "note": "",
   "items": [
    {
     "n": "Classic Nimbu Pani / Shikanji",
     "d": "Fresh lime cooler with black salt and roasted cumin.",
     "v": true
    },
    {
     "n": "Aam Panna",
     "d": "Tangy cooler made with aam panna crush, cumin and mint.",
     "v": true
    },
    {
     "n": "Jaljeera Fizz",
     "d": "Spiced cumin-tamarind digestive with a soda sparkle.",
     "v": true
    },
    {
     "n": "Cold Drinks (Mix)",
     "d": "An assortment of chilled soft drinks over ice.",
     "v": true
    },
    {
     "n": "Thandai",
     "d": "Chilled milk with almonds, fennel, cardamom and saffron.",
     "v": true
    },
    {
     "n": "Mint Lassi / Chaas",
     "d": "Sweet mint lassi or salted, spiced buttermilk.",
     "v": true
    },
    {
     "n": "Masala Chaas",
     "d": "Chilled spiced buttermilk with roasted cumin and fresh coriander.",
     "v": true
    },
    {
     "n": "Milk Tea",
     "d": "Strong, creamy tea brewed with milk.",
     "v": true
    },
    {
     "n": "Masala Tea",
     "d": "Spiced tea with cardamom, ginger and whole spices.",
     "v": true
    },
    {
     "n": "Lemon Tea",
     "d": "Light, refreshing tea with fresh lemon.",
     "v": true
    },
    {
     "n": "Black Tea",
     "d": "Pure, bold brewed tea, served without milk.",
     "v": true
    },
    {
     "n": "Kesar Badam Milk",
     "d": "Warm milk with saffron, almonds and cardamom.",
     "v": true
    },
    {
     "n": "Kashmiri Kahwa",
     "d": "Green tea with saffron, cardamom, cinnamon and almonds.",
     "v": true
    },
    {
     "n": "Hot Coffee",
     "d": "Freshly brewed, comforting classic coffee.",
     "v": true
    }
   ]
  },
  {
   "title": "Mocktails",
   "note": "",
   "items": [
    {
     "n": "Rose Sharbat Cooler",
     "d": "Fragrant rose sharbat over ice with a squeeze of lime and basil seeds.",
     "v": true
    },
    {
     "n": "Watermelon Spritz",
     "d": "Fresh watermelon juice with a light fizz and a twist of lime.",
     "v": true
    },
    {
     "n": "Fruit Punch / Orange Cranberry Fizz",
     "d": "A bright, fruity blend of orange and cranberry, topped with sparkle.",
     "v": true
    },
    {
     "n": "Pink Lady",
     "d": "A rosy-pink fruity cooler, lightly sweet with a sparkling finish.",
     "v": true
    },
    {
     "n": "Green Apple Soda",
     "d": "Tangy green apple topped with chilled soda over ice.",
     "v": true
    },
    {
     "n": "Watermelon-Basil Spritz",
     "d": "Juicy watermelon with fresh basil and a crisp sparkling finish.",
     "v": true
    },
    {
     "n": "Blue Curacao / Mint Lemonade",
     "d": "A vivid blue citrus cooler or a crisp mint lemonade, alcohol-free.",
     "v": true
    },
    {
     "n": "Virgin Mojito",
     "d": "Muddled lime and mint with crushed ice and soda.",
     "v": true
    },
    {
     "n": "Mint Mojito",
     "d": "Fresh mint and lime muddled with crushed ice and a splash of soda.",
     "v": true
    },
    {
     "n": "Fresh Lime Soda",
     "d": "Freshly squeezed lime with chilled soda, sweet or salted.",
     "v": true
    }
   ]
  },
  {
   "title": "Soups & Shorba",
   "note": "",
   "items": [
    {
     "n": "Lemon Coriander Soup",
     "d": "Light vegetable broth lifted with fresh coriander and lemon.",
     "v": true
    },
    {
     "n": "Spinach Soup",
     "d": "Smooth, wholesome purée of garden spinach with a hint of garlic.",
     "v": true
    },
    {
     "n": "Lauki / Bottle Gourd Soup",
     "d": "Gentle, easy-to-love bottle gourd soup, lightly seasoned.",
     "v": true
    },
    {
     "n": "Cream of Broccoli",
     "d": "Velvety broccoli blended with cream and cracked pepper.",
     "v": true
    },
    {
     "n": "Vegetable Corn Soup",
     "d": "Sweet corn and finely diced vegetables in a silky broth.",
     "v": true
    },
    {
     "n": "Tomato Dhaniya Shorba",
     "d": "Spiced tomato broth infused with fresh coriander.",
     "v": true
    },
    {
     "n": "Dal Shorba",
     "d": "Silky, lightly spiced lentil broth tempered with cumin.",
     "v": true
    },
    {
     "n": "Manchow Soup",
     "d": "Spicy Indo-Chinese soup of vegetables, soy and garlic, topped with crispy noodles.",
     "v": true
    },
    {
     "n": "Cream of Tomato",
     "d": "Ripe tomatoes simmered with cream and herbs, a timeless comfort.",
     "v": true
    },
    {
     "n": "Hot & Sour Soup",
     "d": "Peppery, tangy broth with mushrooms, vegetables and soy.",
     "v": true
    },
    {
     "n": "Cream of Mushroom",
     "d": "Earthy mushrooms blended into a rich, velvety soup.",
     "v": true
    },
    {
     "n": "Clear Soup",
     "d": "A delicate, clean-tasting vegetable consommé.",
     "v": true
    },
    {
     "n": "Palak Shorba",
     "d": "Fragrant spinach shorba with mild Indian spices.",
     "v": true
    },
    {
     "n": "Vegetable Shorba",
     "d": "Aromatic, spiced broth of seasonal vegetables.",
     "v": true
    }
   ]
  },
  {
   "title": "Tandoori",
   "note": "",
   "items": [
    {
     "n": "Paneer Zafrani Tikka",
     "d": "Saffron-marinated paneer, tandoor-grilled.",
     "v": true
    },
    {
     "n": "Paneer Hariyali Tikka",
     "d": "Paneer in a mint-coriander marinade.",
     "v": true
    },
    {
     "n": "Paneer Angari Tikka",
     "d": "Fiery chilli paneer with a smoky char.",
     "v": true
    },
    {
     "n": "Veg Shami Kabab",
     "d": "Soft spiced lentil-vegetable patties.",
     "v": true
    },
    {
     "n": "Veg Burashi Kabab",
     "d": "Well-spiced vegetable kababs, grilled.",
     "v": true
    },
    {
     "n": "Veg Soya Kabab",
     "d": "Protein-rich spiced soya kababs.",
     "v": true
    },
    {
     "n": "Malai Garlic Soya Chaap Tikka",
     "d": "Soya chaap in a creamy garlic marinade.",
     "v": true
    },
    {
     "n": "Malai Garlic Broccoli",
     "d": "Broccoli in a creamy garlic marinade.",
     "v": true
    },
    {
     "n": "Mushroom Hariyali Tikka",
     "d": "Mushrooms in a green herb marinade.",
     "v": true
    },
    {
     "n": "Hara Bhara Kabab",
     "d": "Spinach, pea and potato patties.",
     "v": true
    },
    {
     "n": "Chatpata Aloo Tikka",
     "d": "Tangy spiced potato with chaat masala.",
     "v": true
    },
    {
     "n": "Dahi Kabab",
     "d": "Creamy hung-curd kababs, golden crust.",
     "v": true
    },
    {
     "n": "Chicken Zafrani Tikka",
     "d": "Saffron-marinated chicken from the tandoor.",
     "v": false
    },
    {
     "n": "Chicken Pahadi Kabab",
     "d": "Chicken in a green pahadi herb marinade.",
     "v": false
    },
    {
     "n": "Chicken Malai Garlic Tikka",
     "d": "Creamy garlic-marinated chicken tikka.",
     "v": false
    },
    {
     "n": "Chicken Achari Tikka",
     "d": "Chicken in a tangy pickle-spice marinade.",
     "v": false
    },
    {
     "n": "Tandoori Chicken Wings",
     "d": "Spiced yogurt-marinated wings, charred.",
     "v": false
    },
    {
     "n": "Lasooni Fish Tikka",
     "d": "Fish in a garlic-yogurt marinade.",
     "v": false
    },
    {
     "n": "Chicken Angari Tikka",
     "d": "Fiery red-chilli chicken, smoky char.",
     "v": false
    },
    {
     "n": "Chicken Seekh Kabab",
     "d": "Minced chicken skewers, spiced and grilled.",
     "v": false
    },
    {
     "n": "Afghani Tangri Kabab",
     "d": "Chicken drumsticks in a creamy Afghani marinade.",
     "v": false
    },
    {
     "n": "Multani Murgh Tikka",
     "d": "Chicken tikka in a mild, creamy Multani marinade.",
     "v": false
    },
    {
     "n": "Peshawari Chicken Tikka",
     "d": "Chicken tikka in a Peshawari-style spiced marinade.",
     "v": false
    },
    {
     "n": "Amritsari Fish Fry",
     "d": "Crisp spiced fish, Amritsari style.",
     "v": false
    }
   ]
  },
  {
   "title": "Sizzle & Crunch",
   "note": "",
   "items": [
    {
     "n": "Paneer Pakoda",
     "d": "Paneer slices in spiced gram-flour batter.",
     "v": true
    },
    {
     "n": "Onion Pakoda",
     "d": "Sliced onions in a crunchy spiced crust.",
     "v": true
    },
    {
     "n": "Veg Pakoda",
     "d": "Seasonal vegetables fried golden.",
     "v": true
    },
    {
     "n": "Waldorf Salad",
     "d": "Crisp apple, celery and walnuts in a creamy dressing.",
     "v": true
    },
    {
     "n": "Chinese Bhel Salad",
     "d": "Crunchy noodles and vegetables in a tangy sauce.",
     "v": true
    },
    {
     "n": "Mexican Mix Pasta Salad",
     "d": "Pasta, beans and corn in a Mexican-spiced dressing.",
     "v": true
    },
    {
     "n": "Gobi Pakoda",
     "d": "Spiced cauliflower florets, fried crunchy.",
     "v": true
    },
    {
     "n": "Potato Pakoda",
     "d": "Crisp potato slices with ajwain.",
     "v": true
    },
    {
     "n": "Spinach Pakoda",
     "d": "Light, leafy spinach fritters.",
     "v": true
    },
    {
     "n": "Thai Chicken Salad",
     "d": "Chicken and crisp vegetables in a tangy Thai dressing.",
     "v": false
    },
    {
     "n": "Hawaiian Chicken Salad",
     "d": "Chicken with sweet pineapple and fresh greens.",
     "v": false
    },
    {
     "n": "Chicken Pineapple Salad",
     "d": "Tender chicken and juicy pineapple, light dressing.",
     "v": false
    }
   ]
  },
  {
   "title": "Oriental Chinese",
   "note": "",
   "items": [
    {
     "n": "Paneer Shanghai",
     "d": "Crisp paneer in a tangy savoury sauce.",
     "v": true
    },
    {
     "n": "Soya Chilli Chaap",
     "d": "Soya chaap in a soy-chilli sauce.",
     "v": true
    },
    {
     "n": "Crispy Chilli Vegetable",
     "d": "Battered veg in a chilli-garlic sauce.",
     "v": true
    },
    {
     "n": "Soya Chilli Paneer",
     "d": "Paneer tossed in a soy-chilli sauce.",
     "v": true
    },
    {
     "n": "Veg Fingers",
     "d": "Golden crumb-fried vegetable fingers.",
     "v": true
    },
    {
     "n": "Golden Chilli Mushroom",
     "d": "Crisp mushrooms in a golden chilli glaze.",
     "v": true
    },
    {
     "n": "Honey Chilli Potato",
     "d": "Crisp potato in a honey-chilli glaze.",
     "v": true
    },
    {
     "n": "Veg Kurkure",
     "d": "Extra-crunchy spiced vegetable bites.",
     "v": true
    },
    {
     "n": "Veg Manchurian",
     "d": "Veg dumplings in a tangy garlic sauce.",
     "v": true
    },
    {
     "n": "Crispy Chilli Baby Corn",
     "d": "Crunchy baby corn with chilli and garlic.",
     "v": true
    },
    {
     "n": "Corn Cheese Tiki",
     "d": "Corn and cheese in a crisp tiki.",
     "v": true
    },
    {
     "n": "Crispy Veg Spring Rolls",
     "d": "Golden rolls of seasoned vegetables.",
     "v": true
    },
    {
     "n": "French Fries",
     "d": "Crisp golden fries, salt and pepper.",
     "v": true
    },
    {
     "n": "Soya Chilli Chicken",
     "d": "Chicken wok-tossed in soy-chilli sauce.",
     "v": false
    },
    {
     "n": "Lemon Garlic Chicken",
     "d": "Chicken in a zesty lemon-garlic sauce.",
     "v": false
    },
    {
     "n": "Chicken 65",
     "d": "Spicy, crisp South Indian fried chicken.",
     "v": false
    },
    {
     "n": "Dragon Chicken",
     "d": "Crisp chicken in a fiery dragon sauce.",
     "v": false
    },
    {
     "n": "Tai Chi Chicken",
     "d": "Crispy wok-tossed chicken, tangy sauce.",
     "v": false
    },
    {
     "n": "Soya Chilli Fish",
     "d": "Fish in a savoury soy-chilli sauce.",
     "v": false
    },
    {
     "n": "Lemon Garlic Fish",
     "d": "Fish in a zesty lemon-garlic sauce.",
     "v": false
    },
    {
     "n": "Chilli Garlic Prawn",
     "d": "Prawns tossed with chilli and garlic.",
     "v": false
    },
    {
     "n": "Chilli Bamboo Shoot Chicken",
     "d": "Chicken with bamboo shoot and chilli.",
     "v": false
    },
    {
     "n": "Drums of Heaven",
     "d": "Crisp chicken drumettes in a fiery, sticky glaze.",
     "v": false
    },
    {
     "n": "Thai Basil Chicken Wings",
     "d": "Wings tossed with Thai basil and chilli.",
     "v": false
    },
    {
     "n": "Crispy Basil Sweet Chilli Chicken",
     "d": "Crisp chicken in a basil sweet-chilli glaze.",
     "v": false
    },
    {
     "n": "Thai Basil Chilli Fish",
     "d": "Fish tossed with Thai basil and chilli.",
     "v": false
    }
   ]
  },
  {
   "title": "Continental Starters",
   "note": "",
   "items": [
    {
     "n": "Quesadilla — Veg",
     "d": "Toasted tortilla with veg and melted cheese.",
     "v": true
    },
    {
     "n": "Cheese Corn Balls",
     "d": "Crisp balls of corn and molten cheese.",
     "v": true
    },
    {
     "n": "Cottage Cheese Fingers",
     "d": "Paneer fingers in a herbed crumb coat.",
     "v": true
    },
    {
     "n": "Veg Cutlet",
     "d": "Spiced vegetable cutlet, golden-fried.",
     "v": true
    },
    {
     "n": "Vegetable Tempura",
     "d": "Vegetables in a feather-light crisp batter.",
     "v": true
    },
    {
     "n": "Butter Garlic Mushroom",
     "d": "Mushrooms sautéed in garlic butter.",
     "v": true
    },
    {
     "n": "Spinach & Mushroom Puff Rolls",
     "d": "Flaky pastry, creamy spinach and mushroom.",
     "v": true
    },
    {
     "n": "Veg Bhandara",
     "d": "Crisp, golden vegetable starter.",
     "v": true
    },
    {
     "n": "Veg Gold Coin",
     "d": "Golden, crisp-fried vegetable coins.",
     "v": true
    },
    {
     "n": "Corn Fritters",
     "d": "Sweet corn fritters, fried golden.",
     "v": true
    },
    {
     "n": "Crispy Vegetable Cutlet",
     "d": "Vegetable cutlet in a crisp golden coat.",
     "v": true
    },
    {
     "n": "Quesadilla — Non-Veg",
     "d": "Toasted tortilla with chicken and melted cheese.",
     "v": false
    },
    {
     "n": "BBQ Chicken Wings",
     "d": "Chicken wings glazed in smoky BBQ sauce.",
     "v": false
    },
    {
     "n": "Fish Finger",
     "d": "Crumb-fried fish fingers, crisp outside.",
     "v": false
    },
    {
     "n": "Prawn Cocktail",
     "d": "Chilled prawns in classic cocktail sauce.",
     "v": false
    },
    {
     "n": "Thai Cocktail Roll Chicken",
     "d": "Crisp chicken rolls with Thai flavours.",
     "v": false
    },
    {
     "n": "Chicken Cheese Ball",
     "d": "Crisp chicken and cheese balls.",
     "v": false
    },
    {
     "n": "Chicken and Chips",
     "d": "Crumb-fried chicken with golden chips.",
     "v": false
    },
    {
     "n": "Lemon Butter Garlic Chicken",
     "d": "Chicken in a lemon butter garlic sauce.",
     "v": false
    },
    {
     "n": "Chicken Chips",
     "d": "Crisp, golden-fried chicken pieces.",
     "v": false
    },
    {
     "n": "Chicken Barada",
     "d": "Crisp, golden chicken starter, lightly spiced.",
     "v": false
    },
    {
     "n": "Chicken Cutlet",
     "d": "Spiced chicken cutlet in a crisp golden coat.",
     "v": false
    }
   ]
  },
  {
   "title": "Grill & Roast",
   "note": "",
   "items": [
    {
     "n": "Peri Peri Grilled Fish",
     "d": "Fish grilled with a fiery peri peri marinade.",
     "v": false
    },
    {
     "n": "Lemon Grass Grilled Fish",
     "d": "Fish grilled with fragrant lemon grass.",
     "v": false
    },
    {
     "n": "Lemon Grass Grilled Chicken",
     "d": "Chicken infused with fresh lemon grass.",
     "v": false
    },
    {
     "n": "Grilled Chicken Skewers",
     "d": "Marinated chicken skewers, flame-grilled.",
     "v": false
    },
    {
     "n": "Roasted Garlic Chicken",
     "d": "Chicken roasted with golden garlic.",
     "v": false
    },
    {
     "n": "Smoked Roast Chicken",
     "d": "Slow-roasted chicken with a smoky finish.",
     "v": false
    },
    {
     "n": "Chicken Prizar",
     "d": "Tender roasted chicken, lightly seasoned.",
     "v": false
    },
    {
     "n": "Peruvian Grilled Chicken Skewers with Seasonal Salad",
     "d": "Peruvian-spiced grilled skewers with fresh salad.",
     "v": false
    },
    {
     "n": "Grilled Chicken with Mashed Potato",
     "d": "Grilled chicken served with creamy mash.",
     "v": false
    },
    {
     "n": "Mexican Spice Grilled Chicken",
     "d": "Chicken grilled with bold Mexican spices.",
     "v": false
    },
    {
     "n": "Grilled Pork",
     "d": "Tender pork, flame-grilled.",
     "v": false
    },
    {
     "n": "Roasted Pork",
     "d": "Slow-roasted, tender pork.",
     "v": false
    },
    {
     "n": "Smoky Pork",
     "d": "Pork with a deep, smoky flavour.",
     "v": false
    },
    {
     "n": "Chicken Cheesy Ball",
     "d": "Roasted chicken balls with a cheesy centre.",
     "v": false
    }
   ]
  },
  {
   "title": "Chinese Main Course",
   "note": "",
   "items": [
    {
     "n": "Veg Manchurian Ball Gravy",
     "d": "Veg dumplings in a garlic-soy gravy.",
     "v": true
    },
    {
     "n": "Paneer Manchurian Gravy",
     "d": "Paneer in a tangy Manchurian gravy.",
     "v": true
    },
    {
     "n": "Golden Mushroom Chilli Gravy",
     "d": "Crisp mushrooms in a spicy chilli gravy.",
     "v": true
    },
    {
     "n": "Veg Kung Pao Gravy",
     "d": "Vegetables in a sweet-spicy Kung Pao sauce.",
     "v": true
    },
    {
     "n": "Mushroom & Broccoli Gravy",
     "d": "Light, glossy garlic-soy gravy.",
     "v": true
    },
    {
     "n": "Peas Mushroom Gravy",
     "d": "Mushrooms and green peas in a savoury gravy.",
     "v": true
    },
    {
     "n": "Soya Chaap Gravy",
     "d": "Soya chaap in a rich Chinese-style gravy.",
     "v": true
    },
    {
     "n": "Red Thai Curry — Veg",
     "d": "Vegetables in a spicy red Thai coconut curry.",
     "v": true
    },
    {
     "n": "Green Thai Curry — Veg",
     "d": "Vegetables in a fragrant green Thai curry.",
     "v": true
    },
    {
     "n": "Veg Hot Garlic Sauce",
     "d": "Vegetables in a fiery hot garlic sauce.",
     "v": true
    },
    {
     "n": "Chilli Chicken Gravy",
     "d": "Chicken in a spicy chilli-garlic gravy.",
     "v": false
    },
    {
     "n": "Chicken Manchurian Gravy",
     "d": "Chicken in a tangy garlic Manchurian gravy.",
     "v": false
    },
    {
     "n": "Garlic Chilli Fish Gravy",
     "d": "Fish in a garlic-chilli gravy.",
     "v": false
    },
    {
     "n": "Kung Pao Chicken Gravy",
     "d": "Chicken in a sweet-spicy Kung Pao sauce.",
     "v": false
    },
    {
     "n": "Red Thai Curry — Non-Veg",
     "d": "Chicken in a spicy red Thai coconut curry.",
     "v": false
    },
    {
     "n": "Green Thai Curry — Non-Veg",
     "d": "Chicken in a fragrant green Thai curry.",
     "v": false
    },
    {
     "n": "Chicken Hot Garlic Sauce",
     "d": "Chicken in a fiery hot garlic sauce.",
     "v": false
    },
    {
     "n": "Prawn Hot Garlic Sauce",
     "d": "Prawns in a fiery hot garlic sauce.",
     "v": false
    },
    {
     "n": "Chicken Schezwan Gravy",
     "d": "Chicken in a bold, spicy Schezwan gravy.",
     "v": false
    },
    {
     "n": "Fish Oyster Sauce Gravy",
     "d": "Fish in a savoury oyster-sauce gravy.",
     "v": false
    }
   ]
  },
  {
   "title": "Veg Entrees",
   "note": "",
   "items": [
    {
     "n": "Veg Tawa Fry",
     "d": "Seasonal vegetables tossed on the griddle with onion, tomato and spices.",
     "v": true
    },
    {
     "n": "Veg Banjara",
     "d": "Mixed vegetables in a bold, rustic, spice-forward gravy.",
     "v": true
    },
    {
     "n": "Veg Jaipuri",
     "d": "Colourful vegetables in a rich, creamy Jaipur-style gravy.",
     "v": true
    },
    {
     "n": "Veg Makhani",
     "d": "Vegetables simmered in a silky, buttery tomato gravy.",
     "v": true
    },
    {
     "n": "Veg Zafrani",
     "d": "Vegetables in a royal, creamy gravy scented with saffron.",
     "v": true
    },
    {
     "n": "Aloo Gobi Masala",
     "d": "Potato and cauliflower cooked with onion, tomato and warm spices.",
     "v": true
    },
    {
     "n": "Achari Bhindi Masala",
     "d": "Okra tossed with pickling spices for a tangy, aromatic bite.",
     "v": true
    },
    {
     "n": "Dal Fry",
     "d": "Yellow lentils tempered with garlic, cumin and tomato.",
     "v": true
    },
    {
     "n": "Yellow Dal Tadka",
     "d": "Home-style yellow dal finished with a sizzling ghee tadka.",
     "v": true
    },
    {
     "n": "Dal Makhani",
     "d": "Black lentils slow-cooked with butter and cream until velvety.",
     "v": true
    },
    {
     "n": "Dal Panchratna",
     "d": "Five lentils simmered together with aromatic spices.",
     "v": true
    },
    {
     "n": "Rajma Punjabi Style",
     "d": "Red kidney beans in a thick, hearty Punjabi masala.",
     "v": true
    },
    {
     "n": "Mushroom Matar",
     "d": "Mushrooms and green peas in a spiced onion-tomato gravy.",
     "v": true
    },
    {
     "n": "Corn Palak Masala",
     "d": "Sweet corn in a smooth, lightly spiced spinach gravy.",
     "v": true
    },
    {
     "n": "Veg Maratha",
     "d": "Mixed vegetables in a robust, spicy gravy with a Maharashtrian touch.",
     "v": true
    },
    {
     "n": "Jackfruit Masala",
     "d": "Tender jackfruit slow-cooked in a hearty onion-tomato masala.",
     "v": true
    },
    {
     "n": "Soya Chaap Masala",
     "d": "Soya chaap simmered in a bold, spicy masala gravy.",
     "v": true
    },
    {
     "n": "Dum Kashmiri Aloo",
     "d": "Baby potatoes slow-cooked dum-style in a fragrant Kashmiri gravy.",
     "v": true
    }
   ]
  },
  {
   "title": "Paneer Entrees",
   "note": "",
   "items": [
    {
     "n": "Paneer Saagwala",
     "d": "Soft paneer cubes in a spiced spinach-greens gravy.",
     "v": true
    },
    {
     "n": "Paneer Kadai Masala",
     "d": "Paneer and capsicum tossed in freshly ground kadai masala.",
     "v": true
    },
    {
     "n": "Paneer Korma",
     "d": "Paneer in a mild, creamy cashew and spice gravy.",
     "v": true
    },
    {
     "n": "Paneer Matar Curry",
     "d": "Paneer and green peas in a comforting homestyle curry.",
     "v": true
    },
    {
     "n": "Malai Kofta",
     "d": "Soft koftas in a rich, creamy gravy.",
     "v": true
    },
    {
     "n": "Veg Kofta Curry",
     "d": "Vegetable koftas in a spiced tomato-onion curry.",
     "v": true
    },
    {
     "n": "Paneer Do Pyaza",
     "d": "Paneer and onions in a spiced, aromatic masala.",
     "v": true
    },
    {
     "n": "Paneer Palak",
     "d": "Paneer in a smooth, lightly spiced spinach gravy.",
     "v": true
    },
    {
     "n": "Handi Paneer",
     "d": "Paneer in a rich, creamy gravy, served handi-style.",
     "v": true
    },
    {
     "n": "Paneer Hyderabadi Masala",
     "d": "Paneer in a rich, aromatic Hyderabadi-style masala.",
     "v": true
    },
    {
     "n": "Spinach Kofta",
     "d": "Spinach koftas in an aromatic, mellow gravy.",
     "v": true
    },
    {
     "n": "Water Pumpkin Kofta",
     "d": "Soft gourd koftas in a mild, spiced gravy.",
     "v": true
    }
   ]
  },
  {
   "title": "Chicken Entrees",
   "note": "",
   "items": [
    {
     "n": "Murgh Tikka Masala (Boneless)",
     "d": "Grilled boneless chicken in a creamy tikka masala.",
     "v": false
    },
    {
     "n": "Chicken Changezi",
     "d": "Chicken in a rich, spiced Mughlai-style gravy.",
     "v": false
    },
    {
     "n": "Chicken Do Pyaza",
     "d": "Chicken and onions in a spiced, aromatic masala.",
     "v": false
    },
    {
     "n": "Murgh Kadai Masala",
     "d": "Chicken and capsicum in fresh kadai masala.",
     "v": false
    },
    {
     "n": "Chicken Kolhapuri",
     "d": "Fiery, spice-rich Kolhapuri-style chicken curry.",
     "v": false
    },
    {
     "n": "Murgh Masala",
     "d": "Chicken in a robust onion-tomato masala.",
     "v": false
    },
    {
     "n": "Murgh Sher-e-Punjab",
     "d": "Hearty Punjabi-style chicken curry.",
     "v": false
    },
    {
     "n": "Chicken Curry",
     "d": "Classic homestyle chicken curry.",
     "v": false
    },
    {
     "n": "Chicken Rara",
     "d": "Chicken in a rich gravy with minced chicken.",
     "v": false
    },
    {
     "n": "Murgh Makhani",
     "d": "Tender chicken in a silky, buttery tomato gravy.",
     "v": false
    }
   ]
  },
  {
   "title": "Fish Entrees",
   "note": "",
   "items": [
    {
     "n": "Fish Masala (Boneless)",
     "d": "Boneless fish in a spiced masala.",
     "v": false
    },
    {
     "n": "Fish Curry",
     "d": "Tender fish in a tangy homestyle curry.",
     "v": false
    },
    {
     "n": "Prawn Masala",
     "d": "Prawns in a spiced onion-tomato masala.",
     "v": false
    },
    {
     "n": "Malai Chingri",
     "d": "Prawns in a creamy coconut-milk curry.",
     "v": false
    },
    {
     "n": "Fish Paturi",
     "d": "Fish in mustard paste, steamed in banana leaf.",
     "v": false
    },
    {
     "n": "Fish Kalia",
     "d": "Bengali-style fish in a rich, spiced gravy.",
     "v": false
    },
    {
     "n": "Jhinga Kadai Masala",
     "d": "Prawns and capsicum in fresh kadai masala.",
     "v": false
    },
    {
     "n": "Spinach Prawn Masala",
     "d": "Prawns in a spiced, creamy spinach masala.",
     "v": false
    }
   ]
  },
  {
   "title": "Mutton Entrees",
   "note": "",
   "items": [
    {
     "n": "Mutton Kosha",
     "d": "Slow-cooked, deeply spiced mutton gravy.",
     "v": false
    },
    {
     "n": "Mutton Curry",
     "d": "Tender mutton in a homestyle gravy.",
     "v": false
    },
    {
     "n": "Mutton Masala",
     "d": "Mutton in a rich, spicy masala.",
     "v": false
    },
    {
     "n": "Mutton Rogan Josh",
     "d": "Kashmiri-style mutton with aromatic spices.",
     "v": false
    },
    {
     "n": "Mutton Mughlai",
     "d": "Mutton in a rich, creamy Mughlai gravy.",
     "v": false
    },
    {
     "n": "Mutton Afghani Style",
     "d": "Mutton in a mild, creamy Afghani-style gravy.",
     "v": false
    },
    {
     "n": "Mutton Hyderabadi",
     "d": "Hyderabadi-style mutton, rich and spicy.",
     "v": false
    },
    {
     "n": "Mutton Saagwala",
     "d": "Tender mutton in a spiced spinach gravy.",
     "v": false
    }
   ]
  },
  {
   "title": "Indian Breads",
   "note": "",
   "items": [
    {
     "n": "Tawa Roti",
     "d": "Soft whole-wheat griddle flatbread.",
     "v": true
    },
    {
     "n": "Tandoori Roti",
     "d": "Whole-wheat roti baked in the tandoor.",
     "v": true
    },
    {
     "n": "Butter Naan",
     "d": "Soft tandoor naan brushed with butter.",
     "v": true
    },
    {
     "n": "Plain Naan",
     "d": "Soft, fluffy tandoor-baked naan.",
     "v": true
    },
    {
     "n": "Missi Roti",
     "d": "Hearty gram-flour roti with light spices.",
     "v": true
    },
    {
     "n": "Lachha Paratha",
     "d": "Flaky, layered tandoor paratha.",
     "v": true
    },
    {
     "n": "Mix Kulcha",
     "d": "Assorted soft tandoor-baked kulchas.",
     "v": true
    },
    {
     "n": "Garlic Naan",
     "d": "Tandoor naan with garlic and coriander.",
     "v": true
    }
   ]
  },
  {
   "title": "Biryani",
   "note": "",
   "items": [
    {
     "n": "Veg Tawa Biryani",
     "d": "Spiced rice with vegetables, tawa-tossed.",
     "v": true
    },
    {
     "n": "Veg Biryani",
     "d": "Fragrant basmati layered with vegetables.",
     "v": true
    },
    {
     "n": "Veg Paneer Tikka Dum Biryani",
     "d": "Dum-cooked rice with grilled paneer tikka.",
     "v": true
    },
    {
     "n": "Veg Dum Biryani",
     "d": "Slow-cooked dum rice with vegetables.",
     "v": true
    },
    {
     "n": "Mughlai Veg Biryani",
     "d": "Rich, aromatic Mughlai-style biryani.",
     "v": true
    },
    {
     "n": "Agra Style Veg Biryani",
     "d": "Mildly spiced Agra-style biryani.",
     "v": true
    },
    {
     "n": "Chicken Dum Biryani",
     "d": "Slow-cooked dum rice with tender chicken.",
     "v": false
    },
    {
     "n": "Chicken Hyderabadi Biryani",
     "d": "Spicy, layered Hyderabadi-style biryani.",
     "v": false
    },
    {
     "n": "Chicken Tikka Biryani (Boneless)",
     "d": "Rice layered with boneless chicken tikka.",
     "v": false
    },
    {
     "n": "Chicken Kolkata Biryani",
     "d": "Mild, aromatic Kolkata-style biryani.",
     "v": false
    },
    {
     "n": "Mutton Dum Biryani",
     "d": "Slow-cooked dum rice with tender mutton.",
     "v": false
    },
    {
     "n": "Mutton Kosha Dum Biryani",
     "d": "Rich kosha-style mutton dum biryani.",
     "v": false
    },
    {
     "n": "Mutton Hyderabadi Biryani",
     "d": "Hyderabadi-style mutton, rich and spicy.",
     "v": false
    },
    {
     "n": "Mutton Kolkata Dum Biryani",
     "d": "Kolkata-style mutton, slow-cooked dum.",
     "v": false
    }
   ]
  },
  {
   "title": "Rice & Pulao",
   "note": "",
   "items": [
    {
     "n": "Plain Rice",
     "d": "Fluffy steamed basmati rice.",
     "v": true
    },
    {
     "n": "Jeera Rice",
     "d": "Basmati tempered with cumin in ghee.",
     "v": true
    },
    {
     "n": "Ghee Rice",
     "d": "Rice finished with fragrant, pure ghee.",
     "v": true
    },
    {
     "n": "Basmati Rice",
     "d": "Long-grain, fluffy steamed basmati.",
     "v": true
    },
    {
     "n": "Peas Pulao",
     "d": "Fragrant rice cooked with green peas.",
     "v": true
    },
    {
     "n": "Veg Pulao",
     "d": "Aromatic rice with mixed vegetables.",
     "v": true
    },
    {
     "n": "Joha Rice",
     "d": "Fragrant, aromatic Assamese joha rice.",
     "v": true
    },
    {
     "n": "Brown Rice",
     "d": "Wholesome, nutty whole-grain rice.",
     "v": true
    },
    {
     "n": "Black Rice",
     "d": "Nutty, deep-purple whole-grain rice.",
     "v": true
    },
    {
     "n": "Kashmiri Pulao",
     "d": "Saffron-scented rice with fruits and nuts.",
     "v": true
    },
    {
     "n": "Mumbai Style Pulao",
     "d": "Spiced, tawa-style rice with vegetables.",
     "v": true
    }
   ]
  },
  {
   "title": "Sides & Salads",
   "note": "",
   "items": [
    {
     "n": "Papad Fry",
     "d": "Crisp, golden fried papad.",
     "v": true
    },
    {
     "n": "Pumpkin Fry",
     "d": "Pumpkin pan-fried with light spices.",
     "v": true
    },
    {
     "n": "Green Salad",
     "d": "Fresh cucumber, tomato, onion and carrot.",
     "v": true
    },
    {
     "n": "Fruit Salad",
     "d": "Seasonal fruits, chilled and lightly tossed.",
     "v": true
    },
    {
     "n": "Russian Salad",
     "d": "Vegetables folded in a creamy dressing.",
     "v": true
    },
    {
     "n": "Macaroni Salad",
     "d": "Macaroni with vegetables in creamy dressing.",
     "v": true
    },
    {
     "n": "Brinjal Fry",
     "d": "Brinjal slices fried crisp with spices.",
     "v": true
    },
    {
     "n": "Aloo Jhuri Bhaja",
     "d": "Aloo bhujia: crisp fried potato strands.",
     "v": true
    },
    {
     "n": "Korean Carrot Salad",
     "d": "Tangy, lightly spiced marinated carrots.",
     "v": true
    },
    {
     "n": "Sprouts Salad",
     "d": "Fresh sprouts with onion, tomato and lemon.",
     "v": true
    },
    {
     "n": "Pasta Salad",
     "d": "Chilled pasta with vegetables and herbs.",
     "v": true
    }
   ]
  },
  {
   "title": "Yoghurt & Condiments",
   "note": "",
   "items": [
    {
     "n": "Boondi Raita",
     "d": "Chilled yogurt with crisp gram-flour pearls.",
     "v": true
    },
    {
     "n": "Pineapple Raita",
     "d": "Sweet-tangy pineapple folded into yogurt.",
     "v": true
    },
    {
     "n": "Cucumber Raita",
     "d": "Cooling cucumber in whisked, spiced yogurt.",
     "v": true
    },
    {
     "n": "Mixed Pickle",
     "d": "Tangy, spiced assorted vegetable pickle.",
     "v": true
    },
    {
     "n": "Mango Pickle",
     "d": "Classic raw-mango pickle with a spicy kick.",
     "v": true
    },
    {
     "n": "Green Chilli Pickle",
     "d": "Fiery pickled green chillies.",
     "v": true
    },
    {
     "n": "Gooseberry Pickle",
     "d": "Tangy, spiced amla pickle.",
     "v": true
    },
    {
     "n": "Onion, Lemon & Chilli",
     "d": "Fresh sliced onion, lemon wedge and chilli.",
     "v": true
    },
    {
     "n": "Green Chutney",
     "d": "Fresh mint-coriander chutney.",
     "v": true
    },
    {
     "n": "Mango Chutney",
     "d": "Sweet-tangy mango chutney.",
     "v": true
    },
    {
     "n": "Mix Raita",
     "d": "Seasonal vegetables in lightly spiced yogurt.",
     "v": true
    },
    {
     "n": "Mint Raita",
     "d": "Fresh mint blended into chilled yogurt.",
     "v": true
    },
    {
     "n": "Pumpkin Raita",
     "d": "Mildly sweet pumpkin in spiced yogurt.",
     "v": true
    },
    {
     "n": "Peanut Chutney",
     "d": "Roasted peanut chutney, lightly spiced.",
     "v": true
    },
    {
     "n": "Garlic Chilli Chutney",
     "d": "Fiery garlic and red-chilli chutney.",
     "v": true
    },
    {
     "n": "Peanut Masala",
     "d": "Peanuts tossed with onion, tomato and spices.",
     "v": true
    },
    {
     "n": "Roasted Peanut",
     "d": "Crunchy roasted peanuts, lightly salted.",
     "v": true
    },
    {
     "n": "Chana Chaat",
     "d": "Chickpeas with onion, lime and chaat masala.",
     "v": true
    },
    {
     "n": "Corn Chaat",
     "d": "Sweet corn with lime, onion and chaat masala.",
     "v": true
    },
    {
     "n": "Papad Bhurje",
     "d": "Crushed papad with onion, tomato and spices.",
     "v": true
    }
   ]
  },
  {
   "title": "Assamese Traditional",
   "note": "",
   "items": [
    {
     "n": "Mati Mahor Dal",
     "d": "Rustic black gram dal, an Assamese staple.",
     "v": true
    },
    {
     "n": "Mix Sabji",
     "d": "Seasonal vegetables, lightly spiced.",
     "v": true
    },
    {
     "n": "Aloo Phool Gobi Matar Sabji",
     "d": "Potato, cauliflower and peas, home-style.",
     "v": true
    },
    {
     "n": "Papaya Khar",
     "d": "Raw papaya in traditional khar.",
     "v": true
    },
    {
     "n": "Kaldil Bhaji",
     "d": "Banana flower stir-fry, Assamese style.",
     "v": true
    },
    {
     "n": "Pani Lau Khar",
     "d": "Bottle gourd in a light khar broth.",
     "v": true
    },
    {
     "n": "Dal Bora",
     "d": "Crisp lentil fritters, Assamese style.",
     "v": true
    },
    {
     "n": "Mix Bhaji",
     "d": "Assorted greens and veg, stir-fried.",
     "v": true
    },
    {
     "n": "Dhekia Saag Bhaji",
     "d": "Fiddlehead fern, lightly stir-fried.",
     "v": true
    },
    {
     "n": "Til Dia Chicken",
     "d": "Chicken cooked with toasted sesame.",
     "v": false
    },
    {
     "n": "Local Chicken with Aloo",
     "d": "Country chicken and potato, homestyle.",
     "v": false
    },
    {
     "n": "Duck with Kumura",
     "d": "Traditional Assamese duck curry.",
     "v": false
    },
    {
     "n": "Assamese Style Mutton Curry",
     "d": "Tender mutton in an Assamese-style gravy.",
     "v": false
    },
    {
     "n": "Koldil Chicken",
     "d": "Chicken with banana flower.",
     "v": false
    },
    {
     "n": "Kacha Lonka Chicken",
     "d": "Chicken with fresh green chillies.",
     "v": false
    },
    {
     "n": "Chicken Bamboo Shoot",
     "d": "Chicken with tangy bamboo shoot.",
     "v": false
    },
    {
     "n": "Ou Tenga Fish",
     "d": "Fish in a tangy elephant-apple curry.",
     "v": false
    },
    {
     "n": "Fish Sorso",
     "d": "Fish in a mustard gravy.",
     "v": false
    },
    {
     "n": "Fish Bilahi Tenga",
     "d": "Fish in a sour tomato curry.",
     "v": false
    },
    {
     "n": "Fish Pitika",
     "d": "Mashed fish with mustard oil and onion.",
     "v": false
    },
    {
     "n": "Begena Pitika",
     "d": "Mashed roasted brinjal, mustard oil.",
     "v": true
    },
    {
     "n": "Aloo & Bilahi Pitika",
     "d": "Mashed potato and tomato.",
     "v": true
    },
    {
     "n": "Til Chutney",
     "d": "Nutty sesame chutney.",
     "v": true
    },
    {
     "n": "Mix Chutney",
     "d": "Tangy house mixed chutney.",
     "v": true
    },
    {
     "n": "Dali Bata",
     "d": "Smooth, savoury lentil paste.",
     "v": true
    },
    {
     "n": "Tomato Khejur Chutney",
     "d": "Sweet-tangy tomato and date chutney.",
     "v": true
    },
    {
     "n": "Joha Rice",
     "d": "Fragrant Assamese joha rice.",
     "v": true
    },
    {
     "n": "Assamese Pulao",
     "d": "Mildly spiced Assamese-style pulao.",
     "v": true
    },
    {
     "n": "Crispy Chilli Pork Dry",
     "d": "Crisp pork tossed in chilli sauce.",
     "v": false
    },
    {
     "n": "Pork Dry Fry",
     "d": "Dry-fried pork with spices.",
     "v": false
    },
    {
     "n": "Pork Bamboo Shoot Dry",
     "d": "Dry pork with tangy bamboo shoot.",
     "v": false
    },
    {
     "n": "Til Pork",
     "d": "Pork cooked with toasted sesame.",
     "v": false
    },
    {
     "n": "Pork Curry",
     "d": "Homestyle spiced pork curry.",
     "v": false
    },
    {
     "n": "Pork Bamboo Shoot",
     "d": "Pork curry with bamboo shoot.",
     "v": false
    }
   ]
  },
  {
   "title": "Oriental Main Course",
   "note": "",
   "items": [
    {
     "n": "Veg Hakka Noodles",
     "d": "Wok-tossed noodles, vegetables and soy.",
     "v": true
    },
    {
     "n": "Chilli Garlic Noodles",
     "d": "Noodles stir-fried with garlic and chilli.",
     "v": true
    },
    {
     "n": "Pan Thai Noodles",
     "d": "Thai-style noodles with crisp vegetables.",
     "v": true
    },
    {
     "n": "Pad Thai Noodles",
     "d": "Rice noodles in tamarind sauce with lime.",
     "v": true
    },
    {
     "n": "Rice Noodles",
     "d": "Silky rice noodles with vegetables.",
     "v": true
    },
    {
     "n": "Singapuri Noodles",
     "d": "Rice noodles, vegetables and curry spice.",
     "v": true
    },
    {
     "n": "Veg Fried Rice",
     "d": "Wok-fried rice with fresh vegetables.",
     "v": true
    },
    {
     "n": "Chilli Garlic Fried Rice",
     "d": "Fried rice with roasted garlic and chilli.",
     "v": true
    },
    {
     "n": "Schezwan Fried Rice",
     "d": "Fiery rice in bold Schezwan sauce.",
     "v": true
    },
    {
     "n": "Mughlai Fried Rice (Veg)",
     "d": "Mugbhlai-spiced fried rice with vegetables.",
     "v": true
    },
    {
     "n": "Chicken Hakka Noodles",
     "d": "Wok-tossed noodles with chicken and soy.",
     "v": false
    },
    {
     "n": "Chicken Chilli Garlic Noodles",
     "d": "Noodles with chicken, garlic and chilli.",
     "v": false
    },
    {
     "n": "Chicken Pan Thai Noodles",
     "d": "Thai-style noodles with tender chicken.",
     "v": false
    },
    {
     "n": "Chicken Pad Thai Noodles",
     "d": "Rice noodles, chicken, tamarind and lime.",
     "v": false
    },
    {
     "n": "Chicken Rice Noodles",
     "d": "Silky rice noodles with chicken.",
     "v": false
    },
    {
     "n": "Chicken Singapuri Noodles",
     "d": "Rice noodles, chicken and curry spice.",
     "v": false
    },
    {
     "n": "Chicken Fried Rice",
     "d": "Wok-fried rice with tender chicken.",
     "v": false
    },
    {
     "n": "Chicken Chilli Garlic Fried Rice",
     "d": "Fried rice with chicken, garlic and chilli.",
     "v": false
    },
    {
     "n": "Chicken Schezwan Fried Rice",
     "d": "Fiery Schezwan rice with chicken.",
     "v": false
    },
    {
     "n": "Mughlai Fried Rice (Non-Veg)",
     "d": "Richly spiced Mughlai fried rice, non-veg.",
     "v": false
    }
   ]
  },
  {
   "title": "Pasta & Risotto",
   "note": "",
   "items": [
    {
     "n": "Aglio e Olio",
     "d": "Pasta in garlic-infused olive oil, chilli and herbs.",
     "v": true
    },
    {
     "n": "Penne Alfredo",
     "d": "Penne in a creamy white sauce with garlic and cheese.",
     "v": true
    },
    {
     "n": "Mix Creamy Alfredo",
     "d": "Pasta and vegetables in a rich, creamy white sauce.",
     "v": true
    },
    {
     "n": "Alfredo Pasta",
     "d": "Pasta tossed in a classic creamy Alfredo sauce.",
     "v": true
    },
    {
     "n": "Garlic Parmesan Cheese Risotto",
     "d": "Creamy risotto with roasted garlic and parmesan.",
     "v": true
    },
    {
     "n": "Spinach Garlic Risotto",
     "d": "Silky risotto folded with spinach and garlic.",
     "v": true
    },
    {
     "n": "Creamy Italian Mushroom Risotto",
     "d": "Arborio rice slow-cooked with mushrooms and cream.",
     "v": true
    },
    {
     "n": "Spaghetti Alfredo / Red Sauce",
     "d": "Spaghetti in creamy Alfredo or tangy red sauce.",
     "v": true
    },
    {
     "n": "Macaroni Vegetable Spanish Sauce",
     "d": "Macaroni and vegetables in a zesty Spanish sauce.",
     "v": true
    },
    {
     "n": "Penne Pasta Red Sauce",
     "d": "Penne in tangy tomato sauce with garlic and herbs.",
     "v": true
    },
    {
     "n": "Vegetable Au Gratin",
     "d": "Vegetables baked in a creamy cheese sauce with a golden crust.",
     "v": true
    },
    {
     "n": "Chicken Spinach Risotto",
     "d": "Creamy risotto with tender chicken and spinach.",
     "v": false
    },
    {
     "n": "Chicken Mushroom Risotto",
     "d": "Creamy risotto with chicken and mushrooms.",
     "v": false
    },
    {
     "n": "Shrimp Risotto",
     "d": "Creamy risotto with tender shrimp.",
     "v": false
    },
    {
     "n": "Shrimp Garlic Risotto",
     "d": "Risotto with shrimp and roasted garlic.",
     "v": false
    }
   ]
  },
  {
   "title": "Live Counters",
   "note": "All live counters are served at additional charges.",
   "items": [
    {
     "n": "Pani Puri",
     "d": "Crisp hollow puris filled with spiced potato and chickpeas, served with tangy mint-tamarind water.",
     "v": true
    },
    {
     "n": "Aloo Tikki Chaat",
     "d": "Golden potato tikkis topped with yogurt, chutneys, sev and fresh coriander.",
     "v": true
    },
    {
     "n": "Pasta Live",
     "d": "Pasta cooked fresh to order with vegetables, herbs and a rich sauce.",
     "v": true
    },
    {
     "n": "Cocktail Live",
     "d": "A live bar shaking up fresh cocktails, mixed to order PLEASE All live counters are serz.",
     "v": true
    },
    {
     "n": "Papri Chaat",
     "d": "Crisp papri with potato, chickpeas, yogurt, tangy chutneys and sev.",
     "v": true
    },
    {
     "n": "Fruit Chaat",
     "d": "Seasonal fresh fruit tossed with chaat masala and a squeeze of lime.",
     "v": true
    },
    {
     "n": "Tandoor Live",
     "d": "A live clay-oven station serving hot tandoori favourites, fresh off the grill.",
     "v": true
    },
    {
     "n": "Mocktail Live",
     "d": "Fresh, alcohol-free mocktails shaken and served to order NOTE.",
     "v": true
    }
   ]
  },
  {
   "title": "Bakery Menu",
   "note": "All bakery items are served at additional charges.",
   "items": [
    {
     "n": "Coconut Cookies",
     "d": "Crisp, buttery cookies with toasted coconut.",
     "v": true
    },
    {
     "n": "Butter Cookies",
     "d": "Classic melt-in-the-mouth butter cookies.",
     "v": true
    },
    {
     "n": "Jeera Cookies",
     "d": "Savoury cookies lightly spiced with roasted cumin.",
     "v": true
    },
    {
     "n": "Oats & Raisin Cookies",
     "d": "Wholesome oat cookies with sweet raisins.",
     "v": true
    },
    {
     "n": "Ajwain Cookies",
     "d": "Crisp savoury biscuits with aromatic carom seeds.",
     "v": true
    },
    {
     "n": "Tutti Frutti Cookies",
     "d": "Buttery cookies studded with colourful candied fruit.",
     "v": true
    },
    {
     "n": "Almond (Badam) Cookies",
     "d": "Nutty, crunchy cookies loaded with almonds.",
     "v": true
    },
    {
     "n": "Butter Croissant",
     "d": "Flaky, golden layers of buttery pastry.",
     "v": true
    },
    {
     "n": "Chocolate Puff Pastry",
     "d": "Crisp puff pastry with a rich chocolate filling.",
     "v": true
    },
    {
     "n": "Cream Roll",
     "d": "Crisp pastry roll filled with sweet cream.",
     "v": true
    },
    {
     "n": "Vegetable Puff Patty",
     "d": "Flaky puff pastry with a spiced vegetable filling ems are served at additi.",
     "v": true
    },
    {
     "n": "Chocolate Pastry",
     "d": "Moist chocolate sponge layered with chocolate cream.",
     "v": true
    },
    {
     "n": "Butterscotch Pastry",
     "d": "Soft sponge with butterscotch cream and caramel crunch.",
     "v": true
    },
    {
     "n": "Vanilla Pastry",
     "d": "Light vanilla sponge layered with fresh cream.",
     "v": true
    },
    {
     "n": "Strawberry Pastry",
     "d": "Soft sponge with strawberry cream and fruity sweetness mal charges item.",
     "v": true
    }
   ]
  },
  {
   "title": "Desserts",
   "note": "",
   "items": [
    {
     "n": "Dahi Rasgulla",
     "d": "Soft, spongy rasgullas in sweetened, chilled yogurt.",
     "v": true
    },
    {
     "n": "Gur Payesh",
     "d": "Jaggery rice pudding, creamy and fragrant with cardamom.",
     "v": true
    },
    {
     "n": "Hot Gulab Jamun",
     "d": "Warm, soft milk dumplings soaked in cardamom-scented syrup.",
     "v": true
    },
    {
     "n": "Rabri with Jalebi",
     "d": "Thickened sweet milk paired with crisp, syrupy hot jalebi.",
     "v": true
    },
    {
     "n": "Kesariya Kheer",
     "d": "Slow-cooked rice pudding infused with saffron and nuts.",
     "v": true
    },
    {
     "n": "Shahi Tukda",
     "d": "Crisp fried bread soaked in syrup and topped with rich rabri.",
     "v": true
    },
    {
     "n": "Gajar Ka Halwa",
     "d": "Slow-cooked carrot halwa with ghee, milk and dry fruits.",
     "v": true
    },
    {
     "n": "Moong Dal Halwa",
     "d": "Rich, golden moong dal halwa roasted in pure ghee.",
     "v": true
    },
    {
     "n": "Caramel Custard",
     "d": "Smooth, chilled custard crowned with golden caramel.",
     "v": true
    },
    {
     "n": "Ice Cream",
     "d": "Vanilla, Strawberry, Butterscotch and Chocolate.",
     "v": true
    }
   ]
  }
 ],
 "pureVeg": [
  {
   "title": "Beverages",
   "note": "",
   "items": [
    {
     "n": "Classic Nimbu Pani / Shikanji",
     "d": "Fresh lime cooler with black salt and roasted cumin.",
     "v": true
    },
    {
     "n": "Aam Panna",
     "d": "Tangy cooler made with aam panna crush, cumin and mint.",
     "v": true
    },
    {
     "n": "Jaljeera Fizz",
     "d": "Spiced cumin-tamarind digestive with a soda sparkle.",
     "v": true
    },
    {
     "n": "Cold Drinks (Mix)",
     "d": "An assortment of chilled soft drinks over ice.",
     "v": true
    },
    {
     "n": "Thandai",
     "d": "Chilled milk with almonds, fennel, cardamom and saffron.",
     "v": true
    },
    {
     "n": "Mint Lassi / Chaas",
     "d": "Sweet mint lassi or salted, spiced buttermilk.",
     "v": true
    },
    {
     "n": "Masala Chaas",
     "d": "Chilled spiced buttermilk with roasted cumin and fresh coriander.",
     "v": true
    },
    {
     "n": "Milk Tea",
     "d": "Strong, creamy tea brewed with milk.",
     "v": true
    },
    {
     "n": "Masala Tea",
     "d": "Spiced tea with cardamom, ginger and whole spices.",
     "v": true
    },
    {
     "n": "Lemon Tea",
     "d": "Light, refreshing tea with fresh lemon.",
     "v": true
    },
    {
     "n": "Black Tea",
     "d": "Pure, bold brewed tea, served without milk.",
     "v": true
    },
    {
     "n": "Kesar Badam Milk",
     "d": "Warm milk with saffron, almonds and cardamom.",
     "v": true
    },
    {
     "n": "Kashmiri Kahwa",
     "d": "Green tea with saffron, cardamom, cinnamon and almonds.",
     "v": true
    },
    {
     "n": "Hot Coffee",
     "d": "Freshly brewed, comforting classic coffee.",
     "v": true
    }
   ]
  },
  {
   "title": "Mocktails",
   "note": "",
   "items": [
    {
     "n": "Rose Sharbat Cooler",
     "d": "Fragrant rose sharbat over ice with a squeeze of lime and basil seeds.",
     "v": true
    },
    {
     "n": "Watermelon Spritz",
     "d": "Fresh watermelon juice with a light fizz and a twist of lime.",
     "v": true
    },
    {
     "n": "Fruit Punch / Orange Cranberry Fizz",
     "d": "A bright, fruity blend of orange and cranberry, topped with sparkle.",
     "v": true
    },
    {
     "n": "Pink Lady",
     "d": "A rosy-pink fruity cooler, lightly sweet with a sparkling finish.",
     "v": true
    },
    {
     "n": "Green Apple Soda",
     "d": "Tangy green apple topped with chilled soda over ice.",
     "v": true
    },
    {
     "n": "Watermelon-Basil Spritz",
     "d": "Juicy watermelon with fresh basil and a crisp sparkling finish.",
     "v": true
    },
    {
     "n": "Blue Curacao / Mint Lemonade",
     "d": "A vivid blue citrus cooler or a crisp mint lemonade, alcohol-free.",
     "v": true
    },
    {
     "n": "Virgin Mojito",
     "d": "Muddled lime and mint with crushed ice and soda.",
     "v": true
    },
    {
     "n": "Mint Mojito",
     "d": "Fresh mint and lime muddled with crushed ice and a splash of soda.",
     "v": true
    },
    {
     "n": "Fresh Lime Soda",
     "d": "Freshly squeezed lime with chilled soda, sweet or salted.",
     "v": true
    }
   ]
  },
  {
   "title": "Soups & Shorba",
   "note": "",
   "items": [
    {
     "n": "Lemon Coriander Soup",
     "d": "Light vegetable broth lifted with fresh coriander and lemon.",
     "v": true
    },
    {
     "n": "Spinach Soup",
     "d": "Smooth, wholesome purée of garden spinach with a hint of garlic.",
     "v": true
    },
    {
     "n": "Lauki / Bottle Gourd Soup",
     "d": "Gentle, easy-to-love bottle gourd soup, lightly seasoned.",
     "v": true
    },
    {
     "n": "Cream of Broccoli",
     "d": "Velvety broccoli blended with cream and cracked pepper.",
     "v": true
    },
    {
     "n": "Vegetable Corn Soup",
     "d": "Sweet corn and finely diced vegetables in a silky broth.",
     "v": true
    },
    {
     "n": "Tomato Dhaniya Shorba",
     "d": "Spiced tomato broth infused with fresh coriander.",
     "v": true
    },
    {
     "n": "Dal Shorba",
     "d": "Silky, lightly spiced lentil broth tempered with cumin.",
     "v": true
    },
    {
     "n": "Manchow Soup",
     "d": "Spicy Indo-Chinese soup of vegetables, soy and garlic, topped with crispy noodles.",
     "v": true
    },
    {
     "n": "Cream of Tomato",
     "d": "Ripe tomatoes simmered with cream and herbs, a timeless comfort.",
     "v": true
    },
    {
     "n": "Hot & Sour Soup",
     "d": "Peppery, tangy broth with mushrooms, vegetables and soy.",
     "v": true
    },
    {
     "n": "Cream of Mushroom",
     "d": "Earthy mushrooms blended into a rich, velvety soup.",
     "v": true
    },
    {
     "n": "Clear Soup",
     "d": "A delicate, clean-tasting vegetable consommé.",
     "v": true
    },
    {
     "n": "Palak Shorba",
     "d": "Fragrant spinach shorba with mild Indian spices.",
     "v": true
    },
    {
     "n": "Vegetable Shorba",
     "d": "Aromatic, spiced broth of seasonal vegetables.",
     "v": true
    }
   ]
  },
  {
   "title": "Tandoori",
   "note": "",
   "items": [
    {
     "n": "Paneer Zafrani Tikka",
     "d": "Saffron-marinated paneer, tandoor-grilled.",
     "v": true
    },
    {
     "n": "Paneer Hariyali Tikka",
     "d": "Paneer in a mint-coriander marinade.",
     "v": true
    },
    {
     "n": "Paneer Angari Tikka",
     "d": "Fiery chilli paneer with a smoky char.",
     "v": true
    },
    {
     "n": "Veg Shami Kabab",
     "d": "Soft spiced lentil-vegetable patties.",
     "v": true
    },
    {
     "n": "Veg Burashi Kabab",
     "d": "Well-spiced vegetable kababs, grilled.",
     "v": true
    },
    {
     "n": "Veg Soya Kabab",
     "d": "Protein-rich spiced soya kababs.",
     "v": true
    },
    {
     "n": "Malai Garlic Soya Chaap Tikka",
     "d": "Soya chaap in a creamy garlic marinade.",
     "v": true
    },
    {
     "n": "Malai Garlic Broccoli",
     "d": "Broccoli in a creamy garlic marinade.",
     "v": true
    },
    {
     "n": "Mushroom Hariyali Tikka",
     "d": "Mushrooms in a green herb marinade.",
     "v": true
    },
    {
     "n": "Hara Bhara Kabab",
     "d": "Spinach, pea and potato patties.",
     "v": true
    },
    {
     "n": "Chatpata Aloo Tikka",
     "d": "Tangy spiced potato with chaat masala.",
     "v": true
    },
    {
     "n": "Dahi Kabab",
     "d": "Creamy hung-curd kababs, golden crust.",
     "v": true
    }
   ]
  },
  {
   "title": "Sizzle & Crunch",
   "note": "",
   "items": [
    {
     "n": "Paneer Pakoda",
     "d": "Paneer slices in spiced gram-flour batter.",
     "v": true
    },
    {
     "n": "Onion Pakoda",
     "d": "Sliced onions in a crunchy spiced crust.",
     "v": true
    },
    {
     "n": "Veg Pakoda",
     "d": "Seasonal vegetables fried golden.",
     "v": true
    },
    {
     "n": "Waldorf Salad",
     "d": "Crisp apple, celery and walnuts in a creamy dressing.",
     "v": true
    },
    {
     "n": "Chinese Bhel Salad",
     "d": "Crunchy noodles and vegetables in a tangy sauce.",
     "v": true
    },
    {
     "n": "Gobi Pakoda",
     "d": "Spiced cauliflower florets, fried crunchy.",
     "v": true
    },
    {
     "n": "Potato Pakoda",
     "d": "Crisp potato slices with ajwain.",
     "v": true
    },
    {
     "n": "Spinach Pakoda",
     "d": "Light, leafy spinach fritters.",
     "v": true
    },
    {
     "n": "Mexican Mix Pasta Salad",
     "d": "Pasta, beans and corn in a Mexican-spiced dressing.",
     "v": true
    }
   ]
  },
  {
   "title": "Oriental Chinese",
   "note": "",
   "items": [
    {
     "n": "Paneer Shanghai",
     "d": "Crisp paneer in a tangy savoury sauce.",
     "v": true
    },
    {
     "n": "Soya Chilli Chaap",
     "d": "Soya chaap in a soy-chilli sauce.",
     "v": true
    },
    {
     "n": "Crispy Chilli Vegetable",
     "d": "Battered veg in a chilli-garlic sauce.",
     "v": true
    },
    {
     "n": "Soya Chilli Paneer",
     "d": "Paneer tossed in a soy-chilli sauce.",
     "v": true
    },
    {
     "n": "Veg Fingers",
     "d": "Golden crumb-fried vegetable fingers.",
     "v": true
    },
    {
     "n": "Golden Chilli Mushroom",
     "d": "Crisp mushrooms in a golden chilli glaze.",
     "v": true
    },
    {
     "n": "Honey Chilli Potato",
     "d": "Crisp potato in a honey-chilli glaze.",
     "v": true
    },
    {
     "n": "Veg Kurkure",
     "d": "Extra-crunchy spiced vegetable bites.",
     "v": true
    },
    {
     "n": "Veg Manchurian",
     "d": "Veg dumplings in a tangy garlic sauce.",
     "v": true
    },
    {
     "n": "Crispy Chilli Baby Corn",
     "d": "Crunchy baby corn with chilli and garlic.",
     "v": true
    },
    {
     "n": "Corn Cheese Tiki",
     "d": "Corn and cheese in a crisp tiki.",
     "v": true
    },
    {
     "n": "Crispy Veg Spring Rolls",
     "d": "Golden rolls of seasoned vegetables.",
     "v": true
    },
    {
     "n": "French Fries",
     "d": "Crisp golden fries, salt and pepper.",
     "v": true
    }
   ]
  },
  {
   "title": "Continental Starters",
   "note": "",
   "items": [
    {
     "n": "Quesadilla",
     "d": "Toasted tortilla with veg and melted cheese.",
     "v": true
    },
    {
     "n": "Cheese Corn Balls",
     "d": "Crisp balls of corn and molten cheese.",
     "v": true
    },
    {
     "n": "Cottage Cheese Fingers",
     "d": "Paneer fingers in a herbed crumb coat.",
     "v": true
    },
    {
     "n": "Veg Cutlet",
     "d": "Spiced vegetable cutlet, golden-fried.",
     "v": true
    },
    {
     "n": "Vegetable Tempura",
     "d": "Vegetables in a feather-light crisp batter.",
     "v": true
    },
    {
     "n": "Butter Garlic Mushroom",
     "d": "Mushrooms sautéed in garlic butter.",
     "v": true
    },
    {
     "n": "Spinach & Mushroom Puff Rolls",
     "d": "Flaky pastry, creamy spinach and mushroom.",
     "v": true
    },
    {
     "n": "Veg Bhandara",
     "d": "Crisp, golden vegetable starter.",
     "v": true
    },
    {
     "n": "Veg Gold Coin",
     "d": "Golden, crisp-fried vegetable coins.",
     "v": true
    },
    {
     "n": "Corn Fritters",
     "d": "Sweet corn fritters, fried golden.",
     "v": true
    },
    {
     "n": "Crispy Vegetable Cutlet",
     "d": "Vegetable cutlet in a crisp golden coat.",
     "v": true
    }
   ]
  },
  {
   "title": "Chinese Main Course",
   "note": "",
   "items": [
    {
     "n": "Veg Manchurian Ball Gravy",
     "d": "Veg dumplings in a garlic-soy gravy.",
     "v": true
    },
    {
     "n": "Paneer Manchurian Gravy",
     "d": "Paneer in a tangy Manchurian gravy.",
     "v": true
    },
    {
     "n": "Golden Mushroom Chilli Gravy",
     "d": "Crisp mushrooms in a spicy chilli gravy.",
     "v": true
    },
    {
     "n": "Veg Kung Pao Gravy",
     "d": "Vegetables in a sweet-spicy Kung Pao sauce.",
     "v": true
    },
    {
     "n": "Mushroom & Broccoli Gravy",
     "d": "Light, glossy garlic-soy gravy.",
     "v": true
    },
    {
     "n": "Peas Mushroom Gravy",
     "d": "Mushrooms and green peas in a savoury gravy.",
     "v": true
    },
    {
     "n": "Soya Chaap Gravy",
     "d": "Soya chaap in a rich Chinese-style gravy.",
     "v": true
    },
    {
     "n": "Red Thai Curry",
     "d": "Vegetables in a spicy red Thai coconut curry.",
     "v": true
    },
    {
     "n": "Green Thai Curry",
     "d": "Vegetables in a fragrant green Thai curry.",
     "v": true
    },
    {
     "n": "Veg Hot Garlic Sauce",
     "d": "Vegetables in a fiery hot garlic sauce.",
     "v": true
    }
   ]
  },
  {
   "title": "Veg Entrees",
   "note": "",
   "items": [
    {
     "n": "Veg Tawa Fry",
     "d": "Seasonal vegetables tossed on the griddle with onion, tomato and spices.",
     "v": true
    },
    {
     "n": "Veg Banjara",
     "d": "Mixed vegetables in a bold, rustic, spice-forward gravy.",
     "v": true
    },
    {
     "n": "Veg Jaipuri",
     "d": "Colourful vegetables in a rich, creamy Jaipur-style gravy.",
     "v": true
    },
    {
     "n": "Veg Makhani",
     "d": "Vegetables simmered in a silky, buttery tomato gravy.",
     "v": true
    },
    {
     "n": "Veg Zafrani",
     "d": "Vegetables in a royal, creamy gravy scented with saffron.",
     "v": true
    },
    {
     "n": "Aloo Gobi Masala",
     "d": "Potato and cauliflower cooked with onion, tomato and warm spices.",
     "v": true
    },
    {
     "n": "Achari Bhindi Masala",
     "d": "Okra tossed with pickling spices for a tangy, aromatic bite.",
     "v": true
    },
    {
     "n": "Dal Fry",
     "d": "Yellow lentils tempered with garlic, cumin and tomato.",
     "v": true
    },
    {
     "n": "Yellow Dal Tadka",
     "d": "Home-style yellow dal finished with a sizzling ghee tadka.",
     "v": true
    },
    {
     "n": "Dal Makhani",
     "d": "Black lentils slow-cooked with butter and cream until velvety.",
     "v": true
    },
    {
     "n": "Dal Panchratna",
     "d": "Five lentils simmered together with aromatic spices.",
     "v": true
    },
    {
     "n": "Rajma Punjabi Style",
     "d": "Red kidney beans in a thick, hearty Punjabi masala.",
     "v": true
    },
    {
     "n": "Mushroom Matar",
     "d": "Mushrooms and green peas in a spiced onion-tomato gravy.",
     "v": true
    },
    {
     "n": "Corn Palak Masala",
     "d": "Sweet corn in a smooth, lightly spiced spinach gravy.",
     "v": true
    },
    {
     "n": "Veg Maratha",
     "d": "Mixed vegetables in a robust, spicy gravy with a Maharashtrian touch.",
     "v": true
    },
    {
     "n": "Jackfruit Masala",
     "d": "Tender jackfruit slow-cooked in a hearty onion-tomato masala.",
     "v": true
    },
    {
     "n": "Soya Chaap Masala",
     "d": "Soya chaap simmered in a bold, spicy masala gravy.",
     "v": true
    },
    {
     "n": "Dum Kashmiri Aloo",
     "d": "Baby potatoes slow-cooked dum-style in a fragrant Kashmiri gravy.",
     "v": true
    }
   ]
  },
  {
   "title": "Paneer Entrees",
   "note": "",
   "items": [
    {
     "n": "Paneer Saagwala",
     "d": "Soft paneer cubes in a spiced spinach-greens gravy.",
     "v": true
    },
    {
     "n": "Paneer Kadai Masala",
     "d": "Paneer and capsicum tossed in freshly ground kadai masala.",
     "v": true
    },
    {
     "n": "Paneer Korma",
     "d": "Paneer in a mild, creamy cashew and spice gravy.",
     "v": true
    },
    {
     "n": "Paneer Matar Curry",
     "d": "Paneer and green peas in a comforting homestyle curry.",
     "v": true
    },
    {
     "n": "Malai Kofta",
     "d": "Soft koftas in a rich, creamy gravy.",
     "v": true
    },
    {
     "n": "Veg Kofta Curry",
     "d": "Vegetable koftas in a spiced tomato-onion curry.",
     "v": true
    },
    {
     "n": "Paneer Do Pyaza",
     "d": "Paneer and onions in a spiced, aromatic masala.",
     "v": true
    },
    {
     "n": "Paneer Palak",
     "d": "Paneer in a smooth, lightly spiced spinach gravy.",
     "v": true
    },
    {
     "n": "Handi Paneer",
     "d": "Paneer in a rich, creamy gravy, served handi-style.",
     "v": true
    },
    {
     "n": "Paneer Hyderabadi Masala",
     "d": "Paneer in a rich, aromatic Hyderabadi-style masala.",
     "v": true
    },
    {
     "n": "Spinach Kofta",
     "d": "Spinach koftas in an aromatic, mellow gravy.",
     "v": true
    },
    {
     "n": "Water Pumpkin Kofta",
     "d": "Soft gourd koftas in a mild, spiced gravy.",
     "v": true
    }
   ]
  },
  {
   "title": "Indian Breads",
   "note": "",
   "items": [
    {
     "n": "Tawa Roti",
     "d": "Soft whole-wheat griddle flatbread.",
     "v": true
    },
    {
     "n": "Tandoori Roti",
     "d": "Whole-wheat roti baked in the tandoor.",
     "v": true
    },
    {
     "n": "Butter Naan",
     "d": "Soft tandoor naan brushed with butter.",
     "v": true
    },
    {
     "n": "Plain Naan",
     "d": "Soft, fluffy tandoor-baked naan.",
     "v": true
    },
    {
     "n": "Missi Roti",
     "d": "Hearty gram-flour roti with light spices.",
     "v": true
    },
    {
     "n": "Lachha Paratha",
     "d": "Flaky, layered tandoor paratha.",
     "v": true
    },
    {
     "n": "Mix Kulcha",
     "d": "Assorted soft tandoor-baked kulchas.",
     "v": true
    },
    {
     "n": "Garlic Naan",
     "d": "Tandoor naan with garlic and coriander.",
     "v": true
    }
   ]
  },
  {
   "title": "Biryani",
   "note": "",
   "items": [
    {
     "n": "Veg Tawa Biryani",
     "d": "Spiced rice with vegetables, tawa-tossed.",
     "v": true
    },
    {
     "n": "Veg Biryani",
     "d": "Fragrant basmati layered with vegetables.",
     "v": true
    },
    {
     "n": "Veg Paneer Tikka Dum Biryani",
     "d": "Dum-cooked rice with grilled paneer tikka.",
     "v": true
    },
    {
     "n": "Veg Dum Biryani",
     "d": "Slow-cooked dum rice with vegetables.",
     "v": true
    },
    {
     "n": "Mughlai Veg Biryani",
     "d": "Rich, aromatic Mughlai-style biryani.",
     "v": true
    },
    {
     "n": "Agra Style Veg Biryani",
     "d": "Mildly spiced Agra-style biryani.",
     "v": true
    }
   ]
  },
  {
   "title": "Rice & Pulao",
   "note": "",
   "items": [
    {
     "n": "Plain Rice",
     "d": "Fluffy steamed basmati rice.",
     "v": true
    },
    {
     "n": "Jeera Rice",
     "d": "Basmati tempered with cumin in ghee.",
     "v": true
    },
    {
     "n": "Ghee Rice",
     "d": "Rice finished with fragrant, pure ghee.",
     "v": true
    },
    {
     "n": "Basmati Rice",
     "d": "Long-grain, fluffy steamed basmati.",
     "v": true
    },
    {
     "n": "Peas Pulao",
     "d": "Fragrant rice cooked with green peas.",
     "v": true
    },
    {
     "n": "Veg Pulao",
     "d": "Aromatic rice with mixed vegetables.",
     "v": true
    },
    {
     "n": "Joha Rice",
     "d": "Fragrant, aromatic Assamese joha rice.",
     "v": true
    },
    {
     "n": "Brown Rice",
     "d": "Wholesome, nutty whole-grain rice.",
     "v": true
    },
    {
     "n": "Black Rice",
     "d": "Nutty, deep-purple whole-grain rice.",
     "v": true
    },
    {
     "n": "Kashmiri Pulao",
     "d": "Saffron-scented rice with fruits and nuts.",
     "v": true
    },
    {
     "n": "Mumbai Style Pulao",
     "d": "Spiced, tawa-style rice with vegetables.",
     "v": true
    }
   ]
  },
  {
   "title": "Sides & Salads",
   "note": "",
   "items": [
    {
     "n": "Papad Fry",
     "d": "Crisp, golden fried papad.",
     "v": true
    },
    {
     "n": "Pumpkin Fry",
     "d": "Pumpkin pan-fried with light spices.",
     "v": true
    },
    {
     "n": "Green Salad",
     "d": "Fresh cucumber, tomato, onion and carrot.",
     "v": true
    },
    {
     "n": "Fruit Salad",
     "d": "Seasonal fruits, chilled and lightly tossed.",
     "v": true
    },
    {
     "n": "Russian Salad",
     "d": "Vegetables folded in a creamy dressing.",
     "v": true
    },
    {
     "n": "Macaroni Salad",
     "d": "Macaroni with vegetables in creamy dressing.",
     "v": true
    },
    {
     "n": "Brinjal Fry",
     "d": "Brinjal slices fried crisp with spices.",
     "v": true
    },
    {
     "n": "Aloo Jhuri Bhaja",
     "d": "Aloo bhujia: crisp fried potato strands.",
     "v": true
    },
    {
     "n": "Korean Carrot Salad",
     "d": "Tangy, lightly spiced marinated carrots.",
     "v": true
    },
    {
     "n": "Sprouts Salad",
     "d": "Fresh sprouts with onion, tomato and lemon.",
     "v": true
    },
    {
     "n": "Pasta Salad",
     "d": "Chilled pasta with vegetables and herbs.",
     "v": true
    }
   ]
  },
  {
   "title": "Yoghurt & Condiments",
   "note": "",
   "items": [
    {
     "n": "Boondi Raita",
     "d": "Chilled yogurt with crisp gram-flour pearls.",
     "v": true
    },
    {
     "n": "Pineapple Raita",
     "d": "Sweet-tangy pineapple folded into yogurt.",
     "v": true
    },
    {
     "n": "Cucumber Raita",
     "d": "Cooling cucumber in whisked, spiced yogurt.",
     "v": true
    },
    {
     "n": "Mixed Pickle",
     "d": "Tangy, spiced assorted vegetable pickle.",
     "v": true
    },
    {
     "n": "Mango Pickle",
     "d": "Classic raw-mango pickle with a spicy kick.",
     "v": true
    },
    {
     "n": "Green Chilli Pickle",
     "d": "Fiery pickled green chillies.",
     "v": true
    },
    {
     "n": "Gooseberry Pickle",
     "d": "Tangy, spiced amla pickle.",
     "v": true
    },
    {
     "n": "Onion, Lemon & Chilli",
     "d": "Fresh sliced onion, lemon wedge and chilli.",
     "v": true
    },
    {
     "n": "Green Chutney",
     "d": "Fresh mint-coriander chutney.",
     "v": true
    },
    {
     "n": "Mango Chutney",
     "d": "Sweet-tangy mango chutney.",
     "v": true
    },
    {
     "n": "Mix Raita",
     "d": "Seasonal vegetables in lightly spiced yogurt.",
     "v": true
    },
    {
     "n": "Mint Raita",
     "d": "Fresh mint blended into chilled yogurt.",
     "v": true
    },
    {
     "n": "Pumpkin Raita",
     "d": "Mildly sweet pumpkin in spiced yogurt.",
     "v": true
    },
    {
     "n": "Peanut Chutney",
     "d": "Roasted peanut chutney, lightly spiced.",
     "v": true
    },
    {
     "n": "Garlic Chilli Chutney",
     "d": "Fiery garlic and red-chilli chutney.",
     "v": true
    },
    {
     "n": "Peanut Masala",
     "d": "Peanuts tossed with onion, tomato and spices.",
     "v": true
    },
    {
     "n": "Roasted Peanut",
     "d": "Crunchy roasted peanuts, lightly salted.",
     "v": true
    },
    {
     "n": "Chana Chaat",
     "d": "Chickpeas with onion, lime and chaat masala.",
     "v": true
    },
    {
     "n": "Corn Chaat",
     "d": "Sweet corn with lime, onion and chaat masala.",
     "v": true
    },
    {
     "n": "Papad Bhurje",
     "d": "Crushed papad with onion, tomato and spices.",
     "v": true
    }
   ]
  },
  {
   "title": "Assamese Traditional",
   "note": "",
   "items": [
    {
     "n": "Mati Mahor Dal",
     "d": "Rustic black gram dal, an Assamese staple.",
     "v": true
    },
    {
     "n": "Mix Sabji",
     "d": "Seasonal vegetables, lightly spiced.",
     "v": true
    },
    {
     "n": "Aloo Phool Gobi Matar Sabji",
     "d": "Potato, cauliflower and peas, home-style.",
     "v": true
    },
    {
     "n": "Papaya Khar",
     "d": "Raw papaya in traditional khar.",
     "v": true
    },
    {
     "n": "Kaldil Bhaji",
     "d": "Banana flower stir-fry, Assamese style.",
     "v": true
    },
    {
     "n": "Pani Lau Khar",
     "d": "Bottle gourd in a light khar broth.",
     "v": true
    },
    {
     "n": "Dal Bora",
     "d": "Crisp lentil fritters, Assamese style.",
     "v": true
    },
    {
     "n": "Mix Bhaji",
     "d": "Assorted greens and veg, stir-fried.",
     "v": true
    },
    {
     "n": "Dhekia Saag Bhaji",
     "d": "Fiddlehead fern, lightly stir-fried.",
     "v": true
    },
    {
     "n": "Begena Pitika",
     "d": "Mashed roasted brinjal, mustard oil.",
     "v": true
    },
    {
     "n": "Aloo & Bilahi Pitika",
     "d": "Mashed potato and tomato.",
     "v": true
    },
    {
     "n": "Til Chutney",
     "d": "Nutty sesame chutney.",
     "v": true
    },
    {
     "n": "Joha Rice",
     "d": "Fragrant Assamese joha rice.",
     "v": true
    },
    {
     "n": "Mix Chutney",
     "d": "Tangy house mixed chutney.",
     "v": true
    },
    {
     "n": "Dali Bata",
     "d": "Smooth, savoury lentil paste.",
     "v": true
    },
    {
     "n": "Tomato Khejur Chutney",
     "d": "Sweet-tangy tomato and date chutney.",
     "v": true
    },
    {
     "n": "Assamese Pulao",
     "d": "Mildly spiced Assamese-style pulao.",
     "v": true
    }
   ]
  },
  {
   "title": "Oriental Main Course",
   "note": "",
   "items": [
    {
     "n": "Veg Hakka Noodles",
     "d": "Wok-tossed noodles, vegetables and soy.",
     "v": true
    },
    {
     "n": "Chilli Garlic Noodles",
     "d": "Noodles stir-fried with garlic and chilli.",
     "v": true
    },
    {
     "n": "Pan Thai Noodles",
     "d": "Thai-style noodles with crisp vegetables.",
     "v": true
    },
    {
     "n": "Veg Fried Rice",
     "d": "Wok-fried rice with fresh vegetables.",
     "v": true
    },
    {
     "n": "Chilli Garlic Fried Rice",
     "d": "Fried rice with roasted garlic and chilli.",
     "v": true
    },
    {
     "n": "Pad Thai Noodles",
     "d": "Rice noodles in tamarind sauce with lime.",
     "v": true
    },
    {
     "n": "Rice Noodles",
     "d": "Silky rice noodles with vegetables.",
     "v": true
    },
    {
     "n": "Singapuri Noodles",
     "d": "Rice noodles, vegetables and curry spice.",
     "v": true
    },
    {
     "n": "Schezwan Fried Rice",
     "d": "Fiery rice in bold Schezwan sauce.",
     "v": true
    },
    {
     "n": "Mughlai Fried Rice",
     "d": "Mughlai-spiced fried rice with vegetables.",
     "v": true
    }
   ]
  },
  {
   "title": "Pasta & Risotto",
   "note": "",
   "items": [
    {
     "n": "Aglio e Olio",
     "d": "Pasta in garlic-infused olive oil, chilli and herbs.",
     "v": true
    },
    {
     "n": "Penne Alfredo",
     "d": "Penne in a creamy white sauce with garlic and cheese.",
     "v": true
    },
    {
     "n": "Mix Creamy Alfredo",
     "d": "Pasta and vegetables in a rich, creamy white sauce.",
     "v": true
    },
    {
     "n": "Alfredo Pasta",
     "d": "Pasta tossed in a classic creamy Alfredo sauce.",
     "v": true
    },
    {
     "n": "Garlic Parmesan Cheese Risotto",
     "d": "Creamy risotto with roasted garlic and parmesan.",
     "v": true
    },
    {
     "n": "Spinach Garlic Risotto",
     "d": "Silky risotto folded with spinach and garlic.",
     "v": true
    },
    {
     "n": "Spaghetti Alfredo / Red Sauce",
     "d": "Spaghetti in creamy Alfredo or tangy red sauce.",
     "v": true
    },
    {
     "n": "Macaroni Vegetable Spanish Sauce",
     "d": "Macaroni and vegetables in a zesty Spanish sauce.",
     "v": true
    },
    {
     "n": "Penne Pasta Red Sauce",
     "d": "Penne in tangy tomato sauce with garlic and herbs.",
     "v": true
    },
    {
     "n": "Vegetable Au Gratin",
     "d": "Vegetables baked in a creamy cheese sauce with a golden crust.",
     "v": true
    },
    {
     "n": "Creamy Italian Mushroom Risotto",
     "d": "Arborio rice slow-cooked with mushrooms and cream.",
     "v": true
    }
   ]
  },
  {
   "title": "Live Counters",
   "note": "All live counters are served at additional charges.",
   "items": [
    {
     "n": "Pani Puri",
     "d": "Crisp hollow puris filled with spiced potato and chickpeas, served with tangy mint-tamarind water.",
     "v": true
    },
    {
     "n": "Aloo Tikki Chaat",
     "d": "Golden potato tikkis topped with yogurt, chutneys, sev and fresh coriander.",
     "v": true
    },
    {
     "n": "Pasta Live",
     "d": "Pasta cooked fresh to order with vegetables, herbs and a rich sauce.",
     "v": true
    },
    {
     "n": "Cocktail Live",
     "d": "A live bar shaking up fresh cocktails, mixed to order PLEASE All live counters are serz.",
     "v": true
    },
    {
     "n": "Papri Chaat",
     "d": "Crisp papri with potato, chickpeas, yogurt, tangy chutneys and sev.",
     "v": true
    },
    {
     "n": "Fruit Chaat",
     "d": "Seasonal fresh fruit tossed with chaat masala and a squeeze of lime.",
     "v": true
    },
    {
     "n": "Tandoor Live",
     "d": "A live clay-oven station serving hot tandoori favourites, fresh off the grill.",
     "v": true
    },
    {
     "n": "Mocktail Live",
     "d": "Fresh, alcohol-free mocktails shaken and served to order NOTE.",
     "v": true
    }
   ]
  },
  {
   "title": "Bakery Menu",
   "note": "All bakery items are served at additional charges.",
   "items": [
    {
     "n": "Coconut Cookies",
     "d": "Crisp, buttery cookies with toasted coconut.",
     "v": true
    },
    {
     "n": "Butter Cookies",
     "d": "Classic melt-in-the-mouth butter cookies.",
     "v": true
    },
    {
     "n": "Jeera Cookies",
     "d": "Savoury cookies lightly spiced with roasted cumin.",
     "v": true
    },
    {
     "n": "Oats & Raisin Cookies",
     "d": "Wholesome oat cookies with sweet raisins.",
     "v": true
    },
    {
     "n": "Ajwain Cookies",
     "d": "Crisp savoury biscuits with aromatic carom seeds.",
     "v": true
    },
    {
     "n": "Tutti Frutti Cookies",
     "d": "Buttery cookies studded with colourful candied fruit.",
     "v": true
    },
    {
     "n": "Almond (Badam) Cookies",
     "d": "Nutty, crunchy cookies loaded with almonds.",
     "v": true
    },
    {
     "n": "Butter Croissant",
     "d": "Flaky, golden layers of buttery pastry.",
     "v": true
    },
    {
     "n": "Chocolate Puff Pastry",
     "d": "Crisp puff pastry with a rich chocolate filling.",
     "v": true
    },
    {
     "n": "Cream Roll",
     "d": "Crisp pastry roll filled with sweet cream.",
     "v": true
    },
    {
     "n": "Vegetable Puff Patty",
     "d": "Flaky puff pastry with a spiced vegetable filling ems are served at additi.",
     "v": true
    },
    {
     "n": "Chocolate Pastry",
     "d": "Moist chocolate sponge layered with chocolate cream.",
     "v": true
    },
    {
     "n": "Butterscotch Pastry",
     "d": "Soft sponge with butterscotch cream and caramel crunch.",
     "v": true
    },
    {
     "n": "Vanilla Pastry",
     "d": "Light vanilla sponge layered with fresh cream.",
     "v": true
    },
    {
     "n": "Strawberry Pastry",
     "d": "Soft sponge with strawberry cream and fruity sweetness mal charges item.",
     "v": true
    }
   ]
  },
  {
   "title": "Desserts",
   "note": "",
   "items": [
    {
     "n": "Dahi Rasgulla",
     "d": "Soft, spongy rasgullas in sweetened, chilled yogurt.",
     "v": true
    },
    {
     "n": "Gur Payesh",
     "d": "Jaggery rice pudding, creamy and fragrant with cardamom.",
     "v": true
    },
    {
     "n": "Hot Gulab Jamun",
     "d": "Warm, soft milk dumplings soaked in cardamom-scented syrup.",
     "v": true
    },
    {
     "n": "Rabri with Jalebi",
     "d": "Thickened sweet milk paired with crisp, syrupy hot jalebi.",
     "v": true
    },
    {
     "n": "Kesariya Kheer",
     "d": "Slow-cooked rice pudding infused with saffron and nuts.",
     "v": true
    },
    {
     "n": "Shahi Tukda",
     "d": "Crisp fried bread soaked in syrup and topped with rich rabri.",
     "v": true
    },
    {
     "n": "Gajar Ka Halwa",
     "d": "Slow-cooked carrot halwa with ghee, milk and dry fruits.",
     "v": true
    },
    {
     "n": "Moong Dal Halwa",
     "d": "Rich, golden moong dal halwa roasted in pure ghee.",
     "v": true
    },
    {
     "n": "Caramel Custard",
     "d": "Smooth, chilled custard crowned with golden caramel.",
     "v": true
    },
    {
     "n": "Ice Cream",
     "d": "Vanilla, Strawberry, Butterscotch and Chocolate.",
     "v": true
    }
   ]
  }
 ]
};
