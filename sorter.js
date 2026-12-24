// Works out which shop section an item belongs in, from its name.
const SEC={
front:"Flowers and food to go",fruit:"Fruit",veg:"Veg and salad",meat:"Meat, poultry and fish",ready:"Ready meals, pizza and deli",
dairy:"Milk, cheese and yoghurt",tins:"Tins, soup and beans",pasta:"Pasta, rice, sauces and oils",baking:"Baking and eggs",
cereal:"Cereals and spreads",hot:"Tea and coffee",snack:"Crisps, biscuits and sweets",middle:"Specialbuys (middle aisle)",
soft:"Soft drinks and juice",health:"Health, beauty and baby",home:"Household and pets",booze:"Beer, wine and spirits",
frozen:"Frozen",bread:"Bakery"};
// "!" marks words that decide the section whatever else is in the name
const WORDS={
front:"flowers,bouquet,roses,tulips,house plant,!sandwich,!wrap sandwich,sushi,magazine,newspaper,meal deal,pasta salad,salad bowl",
fruit:"apple,banana,pear,orange,satsuma,clementine,tangerine,easy peeler,lemon,lime,grapefruit,grape,strawberry,raspberry,blueberry,blackberry,berry,cherry,plum,peach,nectarine,apricot,mango,melon,watermelon,pineapple,kiwi,pomegranate,fig,date,fruit",
veg:"avocado,potato,baby potato,!baby potato,!baby spinach,!baby corn,!baby leaf,!baby carrot,!baby tomato,sweet potato,jacket potato,maris piper,king edward,carrot,parsnip,swede,turnip,onion,spring onion,red onion,shallot,garlic,ginger,leek,cabbage,red cabbage,kale,spinach,lettuce,rocket,watercress,salad,bagged salad,coleslaw mix,cucumber,tomato,cherry tomato,pepper,red pepper,chilli,red chilli,courgette,aubergine,butternut squash,pumpkin,mushroom,broccoli,cauliflower,sprout,brussels sprout,asparagus,green bean,runner bean,sugar snap,mangetout,sweetcorn cob,corn on the cob,celery,beetroot,radish,fennel,pak choi,beansprout,stir fry,stir fry veg,vegetable,veg,basil,coriander,parsley,fresh herb,fresh basil,fresh coriander,fresh parsley,fresh mint,fresh thyme,rosemary,thyme",
meat:"chicken,chicken breast,chicken thigh,chicken wing,whole chicken,turkey,duck,goose,beef,steak,mince,beef mince,lamb,lamb chop,pork,pork chop,pork belly,gammon,bacon,lardon,sausage,chipolata,pig in blanket,burger,meatball,liver,black pudding,joint,roasting joint,brisket,venison,fish,salmon,smoked salmon,cod,haddock,tuna steak,sea bass,mackerel,trout,prawn,king prawn,mussel,squid,kebab,stewing steak,diced beef",
ready:"!pizza,!pizza dough,ready meal,!lasagne ready meal,!pie,pork pie,!mince pie,sausage roll,scotch egg,quiche,ham,cooked ham,sliced ham,cooked chicken,chicken slice,turkey slice,salami,chorizo,pepperoni,prosciutto,parma ham,cooked meat,pate,houmous,hummus,!dip,guacamole,tzatziki,sour cream dip,!coleslaw,potato salad,olive,falfel,falafel,!hot dog,tofu,fresh pasta,fresh ravioli,ravioli,tortellini,gnocchi,!garlic bread,!dough ball,onion bhaji,samosa,spring roll,party food,antipasti,vegan sausage,vegan burger,veggie sausage,veggie burger,!soup carton,!fresh soup,cottage pie,curry,macaroni cheese,mac and cheese,fishcake",
dairy:"milk,semi skimmed,skimmed milk,whole milk,oat milk,almond milk,soya milk,soy milk,cheese,cheddar,mozzarella,parmesan,feta,halloumi,brie,camembert,stilton,!babybel,cheese slice,grated cheese,cream cheese,philadelphia,cottage cheese,cheesestring,butter,!brandy butter,!brandy cream,margarine,spread,lurpak,cream,double cream,single cream,whipping cream,clotted cream,sour cream,soured cream,creme fraiche,yoghurt,yogurt,greek yoghurt,skyr,kefir,custard pot,fromage frais,rice pudding pot,mousse,trifle,protein yoghurt,fresh custard,dairy free cheese",
tins:"!tinned,!tin,!canned,!soup,baked bean,bean,kidney bean,butter bean,black bean,cannellini bean,mixed bean,chickpea,lentil,chopped tomato,plum tomato,sweetcorn,tuna,sardine,pilchard,corned beef,spam,mushy pea,coconut milk,coconut cream,spaghetti hoop,rice pudding,pulse",
pasta:"pasta,spaghetti,penne,fusilli,macaroni,tagliatelle,linguine,lasagne sheet,lasagne,noodle,rice,basmati,microwave rice,risotto,couscous,quinoa,bulgur wheat,!sauce,!pasta sauce,passata,tomato puree,pesto,curry paste,curry kit,fajita kit,taco kit,taco shell,poppadom,ketchup,tomato ketchup,mayo,mayonnaise,mustard,vinegar,relish,chutney,pickle,gherkin,salad cream,salad dressing,dressing,oil,olive oil,vegetable oil,sunflower oil,coconut oil,rapeseed oil,stock,!stock cube,!stock pot,oxo,gravy,!gravy granule,!stuffing,salt,table salt,black pepper,peppercorn,herb,spice,mixed herb,dried herb,oregano,cumin,paprika,turmeric,chilli powder,chilli flake,curry powder,garlic powder,garlic granule,seasoning,!marinade,sriracha,hot sauce,marmite,jar olive,yorkshire pudding mix,breadcrumb",
baking:"egg,free range egg,flour,plain flour,self raising flour,bread flour,sugar,caster sugar,brown sugar,icing sugar,yeast,baking powder,bicarbonate of soda,cocoa,cocoa powder,vanilla,vanilla extract,food colouring,icing,sprinkle,raisin,sultana,currant,dried fruit,mixed fruit,glace cherry,ground almond,flaked almond,chocolate chip,cooking chocolate,baking chocolate,cake mix,condensed milk,evaporated milk,golden syrup,treacle,suet,cornflour,jelly,custard,custard powder,marzipan,baking paper,!cake case,christmas pudding,sweetener,gelatine",
cereal:"cereal,cornflake,weetabix,wheat biscuit,bran flake,granola,muesli,porridge,porridge oat,oat,shreddies,cheerios,rice krispies,coco pop,cereal bar,breakfast bar,breakfast biscuit,jam,marmalade,honey,peanut butter,almond butter,chocolate spread,nutella,lemon curd,maple syrup,pancake syrup",
hot:"tea,tea bag,green tea,herbal tea,peppermint tea,fruit tea,coffee,instant coffee,ground coffee,coffee bean,coffee pod,coffee capsule,hot chocolate,decaf,horlicks,ovaltine,coffee whitener",
snack:"!crisp,pringle,tortilla chip,dorito,popcorn,pretzel,nut,peanut,cashew,almond,pistachio,walnut,mixed nut,trail mix,biscuit,cookie,digestive,hobnob,shortbread,rich tea,custard cream,jaffa cake,cracker,cream cracker,cheese biscuit,breadstick,rice cake,oatcake,chocolate,dark chocolate,milk chocolate,chocolate bar,selection box,sweet,haribo,chewing gum,mint,marshmallow,protein bar,snack,flapjack,snack bar",
middle:"specialbuy,special buy,middle aisle,!christmas cracker,wrapping paper,candle,batteries,battery,light bulb,sock,toy,compost,garden,tool,card,pan,frying pan",
soft:"!juice,orange juice,apple juice,squash,orange squash,cordial,cola,coke,diet coke,pepsi,lemonade,fizzy drink,pop,energy drink,red bull,tonic,tonic water,soda water,ginger beer,ginger ale,sparkling water,still water,bottled water,water,smoothie,fruit shoot,capri sun,iced tea,iced coffee,elderflower,sports drink,lucozade",
health:"!shampoo,!conditioner,!shower gel,!body wash,!bubble bath,soap,hand soap,hand wash,!hand cream,!face cream,!shaving cream,shaving foam,shaving gel,moisturiser,sun cream,suncream,toothpaste,toothbrush,mouthwash,floss,deodorant,razor,cotton wool,cotton pad,cotton bud,face wipe,makeup,makeup remover,lip balm,hair dye,hairspray,tampon,sanitary towel,pad,liner,paracetamol,ibuprofen,plaster,vitamin,cold and flu,cough syrup,antacid,!baby,!nappy,!nappies,!formula,!toddler,tissue,perfume,nail varnish,contact lens solution",
home:"toilet roll,loo roll,toilet paper,kitchen roll,!paper towel,!washing up liquid,!washing liquid,!washing powder,!washing pod,!laundry,!detergent,!fabric softener,!fabric conditioner,!dishwasher,!dishwasher salt,!dishwasher tablet,!rinse aid,!bleach,!cleaner,!toilet cleaner,!spray cleaner,antibacterial spray,disinfectant,surface wipe,cleaning wipe,!cloth,sponge,scourer,!bin bag,bin liner,!tin foil,!foil,kitchen foil,!cling film,!sandwich bag,!freezer bag,food bag,greaseproof paper,air freshener,!dog,!cat,!puppy,!kitten,!pet,!bird seed,!bird food,!rubber glove,napkin,stain remover,polish,descaler,limescale remover",
booze:"beer,lager,ale,ipa,stout,guinness,cider,wine,red wine,white wine,rose wine,rose,mulled wine,prosecco,champagne,cava,gin,vodka,rum,whisky,whiskey,bourbon,brandy,cognac,tequila,port,sherry,baileys,irish cream,cream liqueur,liqueur,aperol,vermouth,alcohol,sauvignon blanc,merlot,malbec,rioja,pinot grigio,shiraz,!alcohol free beer",
frozen:"!frozen,!ice cream,!ice lolly,!ice cube,ice,pea,petit pois,garden pea,chip,oven chip,french fry,fries,sweet potato fries,potato waffle,waffle,hash brown,potato wedge,smiley,potato croquette,roast potato,yorkshire pudding,fish finger,fish cake,chicken nugget,chicken dipper,chicken goujon,chicken kiev,scampi,battered fish,breaded fish,sorbet,arctic roll,cheesecake,quorn,vol au vent",
bread:"!bread roll,bread,white bread,brown bread,wholemeal,sourdough,loaf,tiger bread,baguette,ciabatta,focaccia,roll,brioche,!brioche bun,!burger bun,!hot dog roll,!hot dog bun,bun,bap,bagel,pitta,naan,wrap,!tortilla wrap,tortilla,crumpet,english muffin,muffin,pancake,scone,teacake,hot cross bun,croissant,pain au chocolat,pastry,danish,doughnut,donut,cake,birthday cake,cupcake,brownie,malt loaf,flatbread,fruit loaf,panettone,stollen,yum yum,thin,sandwich thin,!mince pie,cinnamon roll,swiss roll,!roll white"};
const stem=w=>w.length<4?w:/nappies$/.test(w)?"nappies":w.length<5?w.replace(/([^s])s$/,"$1"):w.replace(/ies$/,"y").replace(/oes$/,"o").replace(/(ch|sh|ss|x)es$/,"$1").replace(/([^s])s$/,"$1");
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f']/g,"").replace(/&/g," and ").replace(/[^a-z ]+/g," ").trim().split(/\s+/).filter(Boolean).map(stem).join(" ");
const DICT=new Map();
for(const s in WORDS)for(let k of WORDS[s].split(",")){const strong=k[0]=="!";k=norm(k);const old=DICT.get(k);if(!old||strong||!old.strong)DICT.set(k,{s,strong})}
const dist=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=c}return p[b.length]};
function sortItem(name,learned={}){
  const n=norm(name);if(learned[n])return learned[n];
  const w=n.split(" ");if(w.includes("frozen"))return"frozen";let best=null,top=-1;
  for(let i=0;i<w.length;i++)for(let j=i+1;j<=Math.min(w.length,i+4);j++){
    const h=DICT.get(w.slice(i,j).join(" "));if(!h)continue;
    const v=(h.strong?1e4:0)+(j-i)*100+j;if(v>top){top=v;best=h.s}}
  if(best)return best;
  let near=3;
  for(const x of w){if(x.length<5)continue;const lim=x.length<8?1:2;
    for(const[k,h]of DICT)if(!k.includes(" ")&&k.length>4&&Math.abs(k.length-x.length)<=lim){const d=dist(x,k);if(d<=lim&&d<near){near=d;best=h.s}}}
  return best;
}
const UNIT=/^(g|kg|ml|l|cl|litres?|pints?|packs?|pk|tins?|bags?|bottles?|boxes|box|jars?|cans?|slices?|lb|oz|loaf|loaves|bunch|bunches|percent)\b/i;
function parse(line){
  let t=line.replace(/^[\s\-*•·▢☐✓\[\]]+/,"").trim(),q=1,m;
  if(m=t.match(/^(\d{1,2})\s*[x×]\s*(.+)$/i)){q=+m[1];t=m[2]}
  else if((m=t.match(/^(\d{1,2})\s+(.+)$/))&&!UNIT.test(m[2])){q=+m[1];t=m[2]}
  else if(m=t.match(/^(.+?)\s*[x×]\s*(\d{1,2})$/i)){q=+m[2];t=m[1]}
  t=t.trim().slice(0,80);
  return t?{name:t[0].toUpperCase()+t.slice(1),qty:Math.max(1,q)}:null;
}
// "500g mince" is 500 g of mince, so different weights of one thing can be added up
const amount=name=>{const m=name.match(/^(\d+(?:\.\d+)?)\s*(kg|g|ml|l|litres?)\s+(?:of\s+)?(.+)$/i);if(!m)return null;
  const u=m[2].toLowerCase(),big=u=="kg"||u[0]=="l";return{n:m[1]*(big?1000:1),unit:/g$/.test(u)?"g":"ml",of:m[3]}};
// two names with the same key are the same thing. Sizes count, so 2 pints and 4 pints stay apart
const key=name=>{const a=amount(name);return a?norm(a.of)+" "+a.unit:[norm(name),...(name.match(/\d+(?:\.\d+)?/g)||[])].join(" ").trim()};
// adds b to a. With "once", one pack does for both, so the bigger quantity wins
function combine(a,b,once){
  const x=amount(a.name),y=amount(b.name);
  if(!x||!y)return{name:a.name,qty:once?Math.max(a.qty,b.qty):a.qty+b.qty};
  if(x.n==y.n)return{name:a.name,qty:a.qty+b.qty};
  const n=x.n*a.qty+y.n*b.qty;
  return{name:(n<1000?+n.toFixed(1)+x.unit:+(n/1000).toFixed(2)+(x.unit=="g"?"kg":"l"))+" "+x.of,qty:1};
}
// one pack of these covers several dinners: three recipes with butter still means one butter.
// An actual count ("2 onions") is different, and gets added up
const LASTS=new Set(["dairy","pasta","baking","cereal","hot","snack","frozen"]);
const lasts=(name,learned)=>{const s=sortItem(name,learned);return LASTS.has(s)||s=="veg"&&/\b(garlic|ginger|basil|coriander|parsley|mint|thyme|rosemary|herb|onion|potato|carrot)\b/.test(norm(name))};
// one shopping list for several dinners, each item knowing which dinners it's for
function shopFor(dinners,learned){
  const m=new Map();
  for(const d of dinners)for(const line of d.ing){
    const p=parse(line);if(!p)continue;const k=key(p.name),o=m.get(k),counted=p.qty>1||/^\s*1\s/.test(line);
    m.set(k,o?{...combine(o,p,!(o.counted&&counted)&&lasts(p.name,learned)),counted:o.counted||counted,for:o.for.includes(d.name)?o.for:[...o.for,d.name]}
      :{...p,counted,for:[d.name]})}
  return[...m.values()];
}
const splitIngredients=t=>t.split(/[\n,;]+/).map(x=>x.replace(/^[\s\-*•·▢☐✓\[\]]+/,"").trim().slice(0,80)).filter(Boolean).slice(0,40);
// reads "Fajitas: chicken, 2 peppers, wraps", one dinner a line. Null if any line isn't like that
function readDinners(text){
  const l=text.replace(/\*\*/g,"").split("\n").map(x=>x.replace(/^[\s\-*•·]*(?:\d+[.)]\s+)?/,"").trim()).filter(Boolean).map(x=>x.match(/^([^:]{2,60}?)\s*:\s*(.*)$/));
  return l.length&&l.every(Boolean)?l.map(m=>({name:m[1][0].toUpperCase()+m[1].slice(1),ing:splitIngredients(m[2])})):null;
}
const STARTERS=`Spaghetti bolognese: Beef mince, Onions, Garlic, Carrots, 2 tinned tomatoes, Tomato puree, Beef stock cubes, Spaghetti, Parmesan
Chilli con carne: Beef mince, Onions, Garlic, Peppers, Kidney beans, Tinned tomatoes, Chilli powder, Cumin, Rice, Soured cream
Fajitas: Chicken breasts, 2 peppers, Red onions, Fajita kit, Guacamole, Soured cream, Grated cheese
Chicken curry: Chicken thighs, Onions, Garlic, Ginger, Curry paste, Coconut milk, Rice, Naan breads
Chicken stir fry: Chicken breasts, Stir fry veg, Spring onions, Garlic, Ginger, Noodles, Soy sauce
Roast chicken: Whole chicken, Potatoes, Carrots, Broccoli, Stuffing, Yorkshire puddings, Gravy granules
Chicken traybake: Chicken thighs, Sweet potatoes, 2 peppers, Red onions, Garlic, Paprika
Chicken kievs and chips: Chicken kievs, Oven chips, Green beans
Sausage and mash: Sausages, Potatoes, Onions, Frozen peas, Butter, Milk, Gravy granules
Toad in the hole: Sausages, Eggs, Plain flour, Milk, Broccoli, Gravy granules
Cottage pie: Beef mince, Onions, Carrots, Potatoes, Frozen peas, Beef stock cubes, Butter
Lasagne: Beef mince, Onions, Garlic, 2 tinned tomatoes, Lasagne sheets, White lasagne sauce, Grated mozzarella, Garlic bread
Tacos: Beef mince, Taco kit, Lettuce, Tomatoes, Grated cheese, Soured cream
Burgers: Burgers, Burger buns, Cheese slices, Lettuce, Tomatoes, Oven chips
Gammon, egg and chips: Gammon steaks, Eggs, Oven chips, Frozen peas
Carbonara: Spaghetti, Smoked lardons, Eggs, Parmesan, Garlic
Fish fingers, chips and peas: Fish fingers, Oven chips, Frozen peas, Tartare sauce
Salmon and new potatoes: Salmon fillets, Baby potatoes, Green beans, Lemons
Tuna pasta bake: Pasta, 2 tinned tuna, Sweetcorn, Pasta bake sauce, Grated cheese
Pizza night: 2 pizzas, Garlic bread, Bagged salad
Jacket potatoes: Baking potatoes, Baked beans, Grated cheese, Butter, Bagged salad
Pesto pasta: Pasta, Pesto, Cherry tomatoes, Frozen peas, Parmesan
Macaroni cheese: Macaroni, Cheddar, Milk, Butter, Plain flour, Broccoli
Omelette: Eggs, Cheddar, Mushrooms, Peppers, Bagged salad
Halloumi wraps: Halloumi, Tortilla wraps, Peppers, Lettuce, Houmous, Sweet chilli sauce
Veggie chilli: Kidney beans, Black beans, Sweet potatoes, Onions, Garlic, Tinned tomatoes, Chilli powder, Rice, Soured cream
Lentil dal: Red lentils, Onions, Garlic, Ginger, Spinach, Coconut milk, Curry powder, Rice, Naan breads
Leek and potato soup: Leeks, Potatoes, Onions, Vegetable stock cubes, Double cream, Crusty bread`;
if(typeof module!="undefined")module.exports={SEC,sortItem,parse,norm,amount,key,combine,lasts,shopFor,readDinners,splitIngredients,STARTERS};
