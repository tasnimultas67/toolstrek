export const LENGTH_UNITS = {
  mm: { label: "Millimeters (mm)", meters: 0.001 },
  cm: { label: "Centimeters (cm)", meters: 0.01 },
  m: { label: "Meters (m)", meters: 1 },
  km: { label: "Kilometers (km)", meters: 1000 },
  in: { label: "Inches (in)", meters: 0.0254 },
  ft: { label: "Feet (ft)", meters: 0.3048 },
  yd: { label: "Yards (yd)", meters: 0.9144 },
};

export const AREA_UNITS = {
  mm2: { label: "Square millimeters (mm²)", squareMeters: 0.000001 },
  cm2: { label: "Square centimeters (cm²)", squareMeters: 0.0001 },
  m2: { label: "Square meters (m²)", squareMeters: 1 },
  km2: { label: "Square kilometers (km²)", squareMeters: 1_000_000 },
  in2: { label: "Square inches (in²)", squareMeters: 0.00064516 },
  ft2: { label: "Square feet (ft²)", squareMeters: 0.09290304 },
  yd2: { label: "Square yards (yd²)", squareMeters: 0.83612736 },
  acre: { label: "Acres (ac)", squareMeters: 4046.8564224 },
  ha: { label: "Hectares (ha)", squareMeters: 10_000 },
};

export const VOLUME_UNITS = {
  mm3: { label: "Cubic millimeters (mm³)", cubicMeters: 1e-9 },
  cm3: { label: "Cubic centimeters (cm³)", cubicMeters: 1e-6 },
  m3: { label: "Cubic meters (m³)", cubicMeters: 1 },
  l: { label: "Liters (L)", cubicMeters: 0.001 },
  ml: { label: "Milliliters (mL)", cubicMeters: 0.000001 },
  gal: { label: "US gallons (gal)", cubicMeters: 0.003785411784 },
  ft3: { label: "Cubic feet (ft³)", cubicMeters: 0.028316846592 },
  in3: { label: "Cubic inches (in³)", cubicMeters: 0.000016387064 },
};

export const AREA_SHAPES = {
  rectangle: { label: "Rectangle", inputs: [["length", "Length"], ["width", "Width"]] },
  square: { label: "Square", inputs: [["side", "Side length"]] },
  circle: { label: "Circle", inputs: [["radius", "Radius"]] },
  triangle: { label: "Triangle", inputs: [["base", "Base"], ["height", "Perpendicular height"], ["sideA", "Side A"], ["sideB", "Side B"]] },
  trapezoid: { label: "Trapezoid", inputs: [["top", "Top parallel side"], ["bottom", "Bottom parallel side"], ["height", "Perpendicular height"], ["sideA", "Left side"], ["sideB", "Right side"]] },
  parallelogram: { label: "Parallelogram", inputs: [["base", "Base"], ["height", "Perpendicular height"], ["side", "Side length"]] },
  ellipse: { label: "Ellipse", inputs: [["radiusX", "Semi-major axis"], ["radiusY", "Semi-minor axis"]] },
};

export const VOLUME_SHAPES = {
  cuboid: { label: "Rectangular prism", inputs: [["length", "Length"], ["width", "Width"], ["height", "Height"]] },
  cube: { label: "Cube", inputs: [["side", "Side length"]] },
  cylinder: { label: "Cylinder", inputs: [["radius", "Radius"], ["height", "Height"]] },
  sphere: { label: "Sphere", inputs: [["radius", "Radius"]] },
  cone: { label: "Cone", inputs: [["radius", "Radius"], ["height", "Height"]] },
  triangularPrism: { label: "Triangular prism", inputs: [["base", "Triangle base"], ["triangleHeight", "Triangle height"], ["depth", "Prism depth"]] },
  squarePyramid: { label: "Square pyramid", inputs: [["side", "Base side"], ["height", "Height"]] },
};

export function calculateArea(shape, values, inputUnit, outputUnit) {
  const spec = AREA_SHAPES[shape];
  if (!spec) return { error: "Choose a supported shape." };
  const dims = Object.fromEntries(spec.inputs.map(([key]) => [key, Number(values[key])]));
  if (Object.values(dims).some((value) => !Number.isFinite(value) || value <= 0)) return { error: "Enter positive, finite measurements for each dimension." };
  const inputScale = LENGTH_UNITS[inputUnit]?.meters;
  const outputScale = AREA_UNITS[outputUnit]?.squareMeters;
  if (!inputScale || !outputScale) return { error: "Choose supported input and output units." };
  const d = Object.fromEntries(Object.entries(dims).map(([key, value]) => [key, value * inputScale]));
  let squareMeters;
  let perimeterMeters = null;
  let formula;
  if (shape === "rectangle") { squareMeters = d.length * d.width; perimeterMeters = 2 * (d.length + d.width); formula = "A = length × width"; }
  if (shape === "square") { squareMeters = d.side ** 2; perimeterMeters = 4 * d.side; formula = "A = side²"; }
  if (shape === "circle") { squareMeters = Math.PI * d.radius ** 2; perimeterMeters = 2 * Math.PI * d.radius; formula = "A = πr²"; }
  if (shape === "triangle") { squareMeters = (d.base * d.height) / 2; perimeterMeters = d.base + d.sideA + d.sideB; formula = "A = (base × perpendicular height) ÷ 2"; }
  if (shape === "trapezoid") { squareMeters = ((d.top + d.bottom) / 2) * d.height; perimeterMeters = d.top + d.bottom + d.sideA + d.sideB; formula = "A = ((top + bottom) ÷ 2) × height"; }
  if (shape === "parallelogram") { squareMeters = d.base * d.height; perimeterMeters = 2 * (d.base + d.side); formula = "A = base × perpendicular height"; }
  if (shape === "ellipse") { squareMeters = Math.PI * d.radiusX * d.radiusY; perimeterMeters = Math.PI * (3 * (d.radiusX + d.radiusY) - Math.sqrt((3 * d.radiusX + d.radiusY) * (d.radiusX + 3 * d.radiusY))); formula = "A = π × semi-major axis × semi-minor axis"; }
  if (!Number.isFinite(squareMeters) || squareMeters < 0) return { error: "The result is outside the supported numeric range." };
  return { error: "", squareMeters, area: squareMeters / outputScale, perimeter: perimeterMeters === null ? null : perimeterMeters / inputScale, formula, outputUnit, inputUnit, shape };
}

export function calculateVolume(shape, values, inputUnit, outputUnit, fillPercent = 100) {
  const spec = VOLUME_SHAPES[shape];
  if (!spec) return { error: "Choose a supported solid." };
  const dims = Object.fromEntries(spec.inputs.map(([key]) => [key, Number(values[key])]));
  if (Object.values(dims).some((value) => !Number.isFinite(value) || value <= 0)) return { error: "Enter positive, finite measurements for each dimension." };
  const inputScale = LENGTH_UNITS[inputUnit]?.meters;
  const outputScale = VOLUME_UNITS[outputUnit]?.cubicMeters;
  const fill = Number(fillPercent);
  if (!inputScale || !outputScale) return { error: "Choose supported input and output units." };
  if (!Number.isFinite(fill) || fill < 0 || fill > 100) return { error: "Fill percentage must be between 0 and 100." };
  const d = Object.fromEntries(Object.entries(dims).map(([key, value]) => [key, value * inputScale]));
  let cubicMeters;
  let formula;
  if (shape === "cuboid") { cubicMeters = d.length * d.width * d.height; formula = "V = length × width × height"; }
  if (shape === "cube") { cubicMeters = d.side ** 3; formula = "V = side³"; }
  if (shape === "cylinder") { cubicMeters = Math.PI * d.radius ** 2 * d.height; formula = "V = πr²h"; }
  if (shape === "sphere") { cubicMeters = (4 / 3) * Math.PI * d.radius ** 3; formula = "V = (4 ÷ 3)πr³"; }
  if (shape === "cone") { cubicMeters = (Math.PI * d.radius ** 2 * d.height) / 3; formula = "V = πr²h ÷ 3"; }
  if (shape === "triangularPrism") { cubicMeters = (d.base * d.triangleHeight * d.depth) / 2; formula = "V = (triangle base × triangle height ÷ 2) × depth"; }
  if (shape === "squarePyramid") { cubicMeters = (d.side ** 2 * d.height) / 3; formula = "V = base side² × height ÷ 3"; }
  if (!Number.isFinite(cubicMeters) || cubicMeters < 0) return { error: "The result is outside the supported numeric range." };
  return { error: "", cubicMeters, volume: cubicMeters / outputScale, filledVolume: (cubicMeters * fill) / 100 / outputScale, fillPercent: fill, formula, outputUnit, inputUnit, shape };
}
