const test=require("node:test"),assert=require("node:assert");
const{SEC,sortItem,parse,key,combine,shopFor,readDinners,STARTERS}=require("../sorter.js");
const EXPECT={
  fruit: ['bananas', 'easy peelers', 'satsumas', 'grapes', 'lemons', 'strawberries', 'apples'],
  front: ['flowers', 'chicken sandwich'],
  veg: ['tomatoes', 'brocolli', 'baby spinach', 'sweet potatoes', 'red onions', 'brussels sprouts', 'mushrooms', 'bag of potatoes', 'peppers', 'parsnips', 'avocados'],
  meat: ['chicken thighs', 'beef mince', '500g mince', 'pigs in blankets', 'smoked salmon', 'streaky bacon', 'pork sausages', 'turkey crown', 'gammon joint'],
  ready: ['pepperoni pizza', 'houmous', 'chicken and mushroom pie', 'cooked ham', 'garlic bread', 'scotch eggs', 'pork pies'],
  dairy: ['semi skimmed milk', '2 pints milk', 'oat milk', 'cheddar', 'double cream', 'greek yogurt', 'unsalted butter', 'brandy butter', 'grated mozzarella'],
  tins: ['tinned tomatoes', 'chopped tomatoes', 'tomato soup', 'baked beans', 'kidney beans', 'tuna', 'coconut milk', 'chickpeas'],
  pasta: ['spaghetti', 'basmati rice', 'pasta sauce', 'olive oil', 'chicken stock cubes', 'gravy granules', 'tomato ketchup', 'soy sauce', 'cranberry sauce', 'stuffing', 'black pepper', 'mayo', 'noodles', 'mint sauce', 'lasagne sheets'],
  baking: ['eggs', 'self raising flour', 'caster sugar', 'chocolate chips', 'baking powder', 'christmas pudding'],
  cereal: ['weetabix', 'porridge oats', 'peanut butter', 'strawberry jam', 'honey', 'granola'],
  hot: ['tea bags', 'instant coffee', 'hot chocolate', 'coffee beans'],
  snack: ['crisps', 'salt and vinegar crisps', 'crisps cheese and onion', 'milk chocolate', 'digestives', 'chocolate biscuits', 'tortilla chips', 'cashews'],
  soft: ['orange juice', 'diet coke', 'sparkling water', 'orange squash', 'lemonade'],
  health: ['shampoo', 'baby wipes', 'nappies', 'toothpaste', 'hand cream', 'paracetamol', 'baby food'],
  home: ['toilet roll', 'washing up liquid', 'dog food', 'cat litter', 'dishwasher tablets', 'bin bags', 'tin foil', 'dog biscuits', 'kitchen roll'],
  booze: ['red wine', 'lager', 'prosecco', 'gin', 'mulled wine', 'baileys'],
  frozen: ['frozen peas', 'oven chips', 'ice cream', 'fish fingers', 'sweet potato fries', 'frozen pizza', 'frozen berries', 'yorkshire puddings', 'chicken nuggets'],
  bread: ['bread', 'wholemeal bread', 'burger buns', 'tortilla wraps', 'croissants', 'hot dog rolls', 'mince pies', 'crumpets', 'bagels', 'hot cross buns', 'chocolate cake', 'pitta bread'],
  middle: ['christmas crackers', 'batteries'],
};
for(const sec in EXPECT)test(SEC[sec],()=>{for(const x of EXPECT[sec])assert.equal(sortItem(parse(x).name),sec,x)});
test("quantities",()=>{
  assert.deepEqual(parse("2x milk"),{name:"Milk",qty:2});
  assert.deepEqual(parse("bread x2"),{name:"Bread",qty:2});
  assert.deepEqual(parse("2 pints milk"),{name:"2 pints milk",qty:1});
});
test("corrections win and unknown items stay unsorted",()=>{
  assert.equal(sortItem("Tomatoes",{tomato:"fruit"}),"fruit");
  assert.equal(sortItem("zzgub"),null);
});
const list=(...d)=>Object.fromEntries(shopFor(d.map((ing,i)=>({name:"D"+i,ing:ing.split(",")}))).map(x=>[x.name,x.qty]));
test("sizes count when deciding if two things are the same",()=>{
  assert.equal(key("Onions"),key("onion"));
  assert.equal(key("500g mince"),key("1.5kg mince"));
  assert.notEqual(key("2 pints milk"),key("4 pints milk"));
  assert.notEqual(key("500g mince"),key("mince"));
});
test("weights add up",()=>{
  assert.deepEqual(combine({name:"500g mince",qty:1},{name:"750g mince",qty:1}),{name:"1.25kg mince",qty:1});
  assert.deepEqual(combine({name:"500g mince",qty:1},{name:"500g mince",qty:1}),{name:"500g mince",qty:2});
  assert.deepEqual(combine({name:"300ml stock",qty:2},{name:"200ml stock",qty:1}),{name:"800ml stock",qty:1});
});
test("ingredients shared between dinners",()=>{
  assert.deepEqual(list("beef mince,butter,rice","beef mince,butter,rice"),{"Beef mince":2,Butter:1,Rice:1});
  assert.deepEqual(list("onions","onions","onions"),{Onions:1});
  assert.deepEqual(list("2 onions","onions","3 onions"),{Onions:5});
  assert.deepEqual(list("2 tinned tomatoes","tinned tomatoes"),{"Tinned tomatoes":3});
  assert.deepEqual(shopFor([{name:"A",ing:["peppers"]},{name:"B",ing:["2 peppers"]}])[0].for,["A","B"]);
});
test("reading pasted dinners",()=>{
  assert.deepEqual(readDinners("1. **Fajitas:** chicken, 2 peppers\n- fish pie: cod"),[{name:"Fajitas",ing:["chicken","2 peppers"]},{name:"Fish pie",ing:["cod"]}]);
  assert.equal(readDinners("chicken\n2 peppers"),null);
  assert.equal(readDinners(""),null);
});
test("every starter ingredient has a place in the shop",()=>{
  for(const d of readDinners(STARTERS))for(const x of d.ing)assert.ok(sortItem(parse(x).name),d.name+": "+x);
});
