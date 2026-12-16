// The colour codes the catalog and Qikink SKUs use (catalog/domain/colours.js).
export const COLOURS = [
  ["Bk", "Black", "#000000"], ["Wh", "White", "#ffffff"], ["Yl", "Yellow", "#facc15"],
  ["BB", "Baby Blue", "#b9dbe8"], ["SG", "Steel Grey", "#9ca3af"], ["Sb", "Sky Blue", "#38bdf8"],
  ["Rb", "Royal Blue", "#394269"], ["Rd", "Red", "#95362c"], ["Pu", "Purple", "#473752"],
  ["pb", "Petrol Blue", "#354c51"], ["Ph", "Peach", "#fed7aa"], ["or", "Orange", "#f97316"],
  ["OG", "Olive Green", "#494932"], ["NYI", "Neon Yellow", "#fde047"], ["Nb", "Navy Blue", "#26303a"],
  ["MYI", "Mustard Yellow", "#b49648"], ["Mh", "Mocha", "#a8a29e"], ["Mnt", "Mint", "#bee7e0"],
  ["Mn", "Maroon", "#482729"], ["LBp", "Light Baby Pink", "#e6cfda"], ["Lv", "Lavender", "#d4cde5"],
  ["Jd", "Jade", "#34d399"], ["Gm", "Grey Melange", "#c2c4c7"], ["GYI", "Golden Yellow", "#e2ad4d"],
  ["Fgn", "Flag Green", "#16a34a"], ["Cor", "Coral", "#ae6d68"], ["Cop", "Copper", "#d97706"],
  ["bn", "Brown", "#431407"], ["Cm", "Charcoal Melange", "#4b5563"], ["BRd", "Brick Red", "#b91c1c"],
  ["Gn", "Bottle Green", "#37563e"], ["Be", "Beige", "#fef3c7"], ["Fl", "Flamingo", "#ec4899"],
  ["OFw", "Off White", "#f4f3e7"],
].map(([code, name, hex]) => ({ code, name, hex }));

export const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
