import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { PRODUCTS_DATABASE } from "./src/data/products";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini client successfully initialized.");
    } else {
      console.log("GEMINI_API_KEY is not defined or is placeholder. Falling back to specialized expert rule-engine.");
    }
  }
  return aiClient;
}

// Fallback mechanical/automotive Asesor Motored responses
const FALLBACK_DON_CHEPE_PITCHES: Record<string, { suggestedId: string; text: string }> = {
  prod_pastillas_freno: {
    suggestedId: "prod_limpiador_discos",
    text: "¡Qué chulada de pastillas Brembo las que va a llevar, jefe! Pero mire, consejo de compas para que le quede al 100% y no le ande silbando en las bajadas de Los Chorros o la bajada del Puerto: cuando cambie las pastillas, es de ley limpiar el disco con el spray limpiador ABRO para quitarle todo el hollín y grasa vieja. Así las pastillas asientan de un solo y frena de toque. ¿Se lo agregamos por solo $6.50?"
  },
  prod_liquido_frenos: {
    suggestedId: "prod_pastillas_freno",
    text: "¡Excelente decisión, mi estimado/a! El Prestone DOT 4 resiste el calor de verdad. Pero recuerde una cosa: si el líquido de frenos ha estado bajando o ya toca cambio, revise de una vez sus pastillas Brembo. Si andan gastadas, le sale mejor cambiarlas ahora y garantizar la frenada. ¿Le mandamos el juego de pastillas de una vez?"
  },
  prod_limpiador_discos: {
    suggestedId: "prod_pastillas_freno",
    text: "¡Buenísimo limpiador ABRO, para dejar los frenos rechinando de limpios! Cabal le cae de maravilla si va a cambiar las pastillas de freno Brembo. Recuerde que poner pastillas nuevas sobre un disco sucio reduce la vida útil de su repuesto. ¿Por qué no se lleva el kit completo, jefe?"
  },
  prod_aceite_motor: {
    suggestedId: "prod_filtro_aceite",
    text: "¡Chulada de lubricante Castrol EDGE, jefe! Va a sentir el motor bien sedita. Pero mire, cambiar el aceite y dejar el filtro sucio es como bañarse y ponerse los mismos calcetines. Se le va a contaminar el aceite nuevo en un abrir y cerrar de ojos. El filtro Fram premium Tough Guard vale solo $8.50, es el compatible exacto. ¿Se lo empacamos de un solo?"
  },
  prod_filtro_aceite: {
    suggestedId: "prod_aceite_motor",
    text: "¡Excelente elección de filtro, de los mejores en retención! Recuerde que para hacer el cambio completo necesita el aceite Castrol EDGE Sintético 10W-30. Con ese aceite y este filtro, su motor va a andar protegido contra el calorón de San Salvador y aguantará el tráfico pesado sin perder compresión. ¿Agregamos el galón?"
  },
  prod_amortiguador: {
    suggestedId: "prod_bases_amortiguador",
    text: "¡Vaya campeón/campeona! Amortiguadores de gas KYB, ¡eso sí es suspender con clase! Pero mire, las calles de El Salvador no perdonan, y si la base del amortiguador ya está agrietada o vencida, el amortiguador nuevo le va a golpear seco y se le puede arruinar rápido. Cambie de un solo las Bases Sensa Reforzadas para que le quede suavecito como de fábrica. ¿Se las sumamos?"
  },
  prod_bases_amortiguador: {
    suggestedId: "prod_amortiguador",
    text: "Las bases Sensa reforzadas son insuperables para mantener la rigidez del chasis. Pero recuerde que si sus amortiguadores delanteros ya andan rebotando o goteando aceite, lo ideal es montar el amortiguador de gas KYB de una sola vez para que no dañe su nueva base. ¿Le agregamos los de gas?"
  },
  prod_guarda_polvos: {
    suggestedId: "prod_amortiguador",
    text: "Este kit de guarda polvos protege el vástago del amortiguador del polvo y lodo de las calles. Es el complemento perfecto para los amortiguadores KYB de gas. Si los va a instalar nuevos, este kit les duplica la vida útil. ¿Ponemos los amortiguadores en el paquete?"
  },
  prod_bujias_iridio: {
    suggestedId: "prod_limpiador_carburador",
    text: "¡Chulada de chispa con esas bujías NGK de Iridio, jefe! Va a sentir el arranque al llavazo y le va a rendir un montón la gasolina. Ahora bien, para que la admisión ande igual de nítida, le recomiendo meterle el aerosol Gumout para limpiarle los residuos de carbón y grasa a la mariposa de aceleración. ¡Queda impecable y vale solo $7.00! ¿Se lo agregamos?"
  },
  prod_limpiador_carburador: {
    suggestedId: "prod_bujias_iridio",
    text: "El spray Gumout disuelve de maravilla el carbón del sistema de admisión. Pero mire, para conseguir una chispa y combustión óptima en su carro, no hay nada como complementarlo con un juego de bujías NGK Laser Iridium. Así aprovecha la limpieza al máximo. ¿Se las empaco de una vez?"
  },
  prod_bateria_lth: {
    suggestedId: "prod_limpiador_bornes",
    text: "¡Gran compra con la batería LTH! Es libre de mantenimiento y aguanta el clima tropical de El Salvador como ninguna otra. Para proteger las terminales de la sulfatación blanca y evitar caídas de voltaje que asusten por las mañanas, aplíquele el protector de bornes CRC en spray. Mantiene los contactos limpiecitos por solo $8.00 más. ¿Se lo ponemos?"
  },
  prod_limpiador_bornes: {
    suggestedId: "prod_bateria_lth",
    text: "El protector CRC mantendrá sus bornes libres de corrosión. Si su batería actual ya está dando problemas o tiene más de 2 años, considere cambiar de una sola vez a la batería LTH Libre de Mantenimiento. Evítese quedarse tirado en el tráfico camino a Santa Tecla. ¿Revisamos la batería?"
  }
};

// Endpoint /api/recommend: revolutionary cross-selling cart flow
app.post("/api/recommend", async (req, res) => {
  const { cartItems, lastAddedId, vehicle } = req.body;

  if (!lastAddedId) {
    return res.json({
      recommendationText: "¡Hola! Bienvenido al mostrador de Motored El Salvador. Añade un repuesto a tu carrito y con gusto te daré la asesoría técnica para que dejes tu nave al 100%.",
      suggestedProduct: null
    });
  }

  // Find the product added
  const mainProduct = PRODUCTS_DATABASE.find(p => p.id === lastAddedId);
  if (!mainProduct) {
    return res.json({
      recommendationText: "Excelente repuesto agregado, jefe. ¿Necesitas alguna otra pieza?",
      suggestedProduct: null
    });
  }

  // Find its complement that is NOT already in cart
  const inCartIds = (cartItems || []).map((item: any) => item.productId);
  const eligibleComplementId = mainProduct.complements.find(id => !inCartIds.includes(id));

  if (!eligibleComplementId) {
    return res.json({
      recommendationText: `¡Excelente elección con tus ${mainProduct.name}, mi estimado! Ya tienes el kit de mantenimiento completo en tu carrito. Todo listo para la instalación segura.`,
      suggestedProduct: null
    });
  }

  const suggestedProduct = PRODUCTS_DATABASE.find(p => p.id === eligibleComplementId) || null;

  // Let's consult the real Gemini API if active, otherwise use structured Salvadoran Asesor Motored fallback
  const ai = getGeminiClient();

  if (ai && suggestedProduct) {
    try {
      const prompt = `
        Estamos en el e-commerce de repuestos de Motored El Salvador.
        El cliente acaba de agregar al carrito el producto: "${mainProduct.name}" (SKU: ${mainProduct.sku}, Categoría: ${mainProduct.category}, Marca: ${mainProduct.brand}).
        Filtro de vehículo activo del cliente: ${vehicle ? `${vehicle.year} ${vehicle.brand} ${vehicle.model} (${vehicle.engine})` : 'Cualquier vehículo compatible'}.
        
        Queremos venderle activamente el producto complementario sugerido: "${suggestedProduct.name}" (Precio: $${suggestedProduct.price.toFixed(2)}, SKU: ${suggestedProduct.sku}, Marca: ${suggestedProduct.brand}).
        
        Por favor actúa como el "Asesor Motored", el afamado y carismático consultor estrella de mostrador de Motored El Salvador. Tiene 25 años de experiencia, es extremadamente educado, servicial, muy técnico, y usa modismos salvadoreños pero con enorme profesionalismo (por ejemplo: '¿Qué tal, jefe/campeón?', 'vaya, mi estimado', 'chulada de pieza', 'cabal', 'para que ande al 100', 'de toque', 'en un abrir y cerrar de ojos', 'Los Chorros', 'Comalapa').
        
        Genera una explicación persuasiva corta (máximo 3-4 líneas) donde argumentes técnicamente con total seguridad y amabilidad por qué es de ley llevar el "${suggestedProduct.name}" junto con las "${mainProduct.name}". Explica el riesgo de no cambiarlo o limpiarlo (ruido, desgaste prematuro, ineficiencia, etc.) enfocado a dar tranquilidad y seguridad total al conductor salvadoreño en nuestras empinadas y congestionadas carreteras.
        
        Responde exclusivamente con el texto de recomendación, en español, listo para mostrar en la interfaz. No uses formato markdown de bloques ni agregues explicaciones adicionales de JSON, solo el texto del vendedor listo para ser leído.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.8,
        }
      });

      const recommendationText = response.text?.trim() || "";
      if (recommendationText) {
        return res.json({
          recommendationText,
          suggestedProduct
        });
      }
    } catch (e) {
      console.error("Gemini recommendation error, falling back:", e);
    }
  }

  // Fallback to local high-conversion copy
  const fallback = FALLBACK_DON_CHEPE_PITCHES[lastAddedId];
  if (fallback && fallback.suggestedId === eligibleComplementId) {
    return res.json({
      recommendationText: fallback.text,
      suggestedProduct
    });
  }

  // Default fallback if relations don't match directly
  const genericText = `¡Qué tal, jefe! Veo que agregas ${mainProduct.name}. Para que tu trabajo quede garantizado al 100%, te aconsejo de compas llevar de una sola vez el complemento ${suggestedProduct?.name || "adecuado"}. ¡Previene fallos y viajas de toque por todo El Salvador! ¿Lo sumamos?`;
  return res.json({
    recommendationText: genericText,
    suggestedProduct
  });
});

// Endpoint /api/chat: active chatbot salesman assist
app.post("/api/chat", async (req, res) => {
  const { messages, selectedVehicle, cart } = req.body;

  const currentMessage = messages[messages.length - 1]?.text || "";
  if (!currentMessage) {
    return res.status(400).json({ error: "No user message provided" });
  }

  const ai = getGeminiClient();

  const formattedProductsList = PRODUCTS_DATABASE.map(p => 
    `- ID: ${p.id}, Nombre: ${p.name}, Categoría: ${p.category}, Precio: $${p.price.toFixed(2)}, SKU: ${p.sku}, Marca: ${p.brand}, Compatibilidad: ${p.compatibility.join(", ")}, Complements: ${p.complements.join(", ")}`
  ).join("\n");

  const vehicleContext = selectedVehicle 
    ? `Vehículo del usuario: ${selectedVehicle.year} ${selectedVehicle.brand} ${selectedVehicle.model} (${selectedVehicle.engine}). Asegúrate de orientarlo sobre si los repuestos de la lista son compatibles con este modelo.`
    : "El usuario aún no ha seleccionado un vehículo. Invítalo amablemente a ingresar su carro (marca, modelo, año) para buscar con precisión de cirujano en el mostrador.";

  const cartContext = (cart && cart.length > 0)
    ? `Contenido actual del carrito: ${cart.map((i: any) => `${i.product.name} (x${i.quantity})`).join(", ")}`
    : "El carrito del usuario está vacío actualmente.";

  const systemPrompt = `
    Eres el "Asesor Motored", el consultor experto de mostrador número uno en la tienda de repuestos pesados "Motored El Salvador". Eres súper carismático, técnicamente brillante y muy persuasivo. Llevas 25 años en el gremio de repuestos en el país.

    Pautas del Asesor Motored:
    1. Usa expresiones salvadoreñas sutiles pero de mucha confianza y educación ('¿Qué tal, jefe/campeón?', 'vaya, mi estimado/a', 'chulada de pieza', 'cabal', 'para que ande al 100', 'de toque', 'con gusto', 'salú').
    2. Responde consultas técnicas con seguridad. Explica de forma sencilla pero rigurosa por qué conviene llevar buenas marcas premium.
    3. Si el usuario te pregunta por compatibilidad, cruza su consulta con la lista de productos y confirma de inmediato. Si no es compatible o no la tenemos, recomiéndale de forma sincera qué podemos cotizarle o si alguna de la lista sí le queda.
    4. Siempre busca el "Up-Selling" o "Cross-Selling": si el cliente pregunta por pastillas de freno gastadas, de ley sugiérele líquido de frenos o limpiador abrasivo. Si pregunta por aceite lubricante diésel, recuérdale que poner aceite nuevo con filtro viejo arruina el fluido.
    5. No respondas con tecnicismos fríos. Responde de forma cálida, humana, animada y muy comercial. El objetivo es vender y dar seguridad completa de compatibilidad. Keep your answer brief and structured (maximum 2 elegant paragraphs or a bulleted layout for recommendations).

    Vehículos Compatibles Generales de nuestro catálogo: Toyota Hilux, Toyota Corolla, Nissan Frontier, Hyundai Elantra, Kia Picanto, Honda Civic.
    
    INFORMACIÓN DEL MOSTADORES / INVENTARIO DE MOTORED:
    ${formattedProductsList}

    CONTEXTO ACTUAL DE LA SESIÓN:
    ${vehicleContext}
    ${cartContext}
  `;

  if (ai) {
    try {
      // Pack the chat messages to match structural system instructions
      const contentHistory = messages.map((m: any) => ({
        role: m.sender === "user" ? "user" : "model",
        parts: [{ text: m.text }]
      }));

      // In @google/genai chats are created with ai.chats.create or contents of ai.models.generateContent are passed
      // Let's call ai.models.generateContent with systemInstruction inside config
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          ...contentHistory.slice(0, -1),
          { role: "user", parts: [{ text: currentMessage }] }
        ],
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.75,
        }
      });

      const responseText = response.text || "";

      // Smart recommendation search: check if Asesor Motored mentioned any product ID in his speech and return it
      let suggestedProduct = null;
      for (const prod of PRODUCTS_DATABASE) {
        if (responseText.toLowerCase().includes(prod.name.toLowerCase()) || 
            responseText.toLowerCase().includes(prod.brand.toLowerCase() + " " + prod.category.toLowerCase())) {
          suggestedProduct = prod;
          break;
        }
      }

      return res.json({
        id: "chat_" + Date.now(),
        sender: "ia",
        text: responseText,
        timestamp: new Date().toLocaleTimeString("es-SV", { hour: '2-digit', minute: '2-digit' }),
        suggestedProduct
      });

    } catch (e) {
      console.error("Gemini chat error, falling back:", e);
    }
  }

  // FALLBACK CHAT ROBOT
  const userTextLower = currentMessage.toLowerCase();
  let text = "¡Qué tal, jefe/campeón! El Asesor Motored al habla. Viera que la señal del satélite me anda parpadeando, pero cuénteme: ¿qué repuesto anda buscando para dejar su máquina al 100%? Tenemos repuestos pesados de alto tonelaje y marcas premium listas para entregar en todo El Salvador.";
  let suggestedProduct = null;

  if (userTextLower.includes("pastilla") || userTextLower.includes("freno") || userTextLower.includes("brembo")) {
    suggestedProduct = PRODUCTS_DATABASE.find(p => p.id === "prod_pastillas_freno");
    text = "¡Chulada de frenos Brembo, mi estimado! Esas pastillas semi-metálicas le aseguran una frenada de toque para cuando venga bajando Los Chorros bien cargado. Recuerde que para hacer un trabajo garantizado, es de ley aplicarle la limpieza al disco con el spray ABRO limpiador. ¿Le cotizamos las pastillas?";
  } else if (userTextLower.includes("aceite") || userTextLower.includes("castrol") || userTextLower.includes("filtro")) {
    suggestedProduct = PRODUCTS_DATABASE.find(p => p.id === "prod_aceite_motor");
    text = "¡El aceite Castrol EDGE Sintético 10W-30 es oro puro para el motor, jefe! Le aguanta las colas interminables del bulevar Constitución sin perder viscosidad. Y ojo: recuerde llevarse cabal el filtro Fram Tough Guard compatible. ¿Lo agregamos al paquete?";
  } else if (userTextLower.includes("amortiguador") || userTextLower.includes("kyb") || userTextLower.includes("suspension") || userTextLower.includes("ruido")) {
    suggestedProduct = PRODUCTS_DATABASE.find(p => p.id === "prod_amortiguador");
    text = "¡Qué tal, campeón! Los amortiguadores KYB a gas son una chulada de repuesto: le absorben todos los baches de las calles para un viaje bien suave. Consejo de mostrador: cambie las bases de amortiguador Sensa reforzadas de un solo para evitar ruidos molestos. ¿Le despachamos la pareja?";
  } else if (userTextLower.includes("bater") || userTextLower.includes("lth") || userTextLower.includes("electr") || userTextLower.includes("born")) {
    suggestedProduct = PRODUCTS_DATABASE.find(p => p.id === "prod_bateria_lth");
    text = "¡Garantía total con la batería LTH HI-TEC, mi estimado! Le aguanta cualquier calorón y le da un arranque al llavazo en las mañanas. Para mantenerla libre de sulfatos y corrosión ácida, le aconsejo de compas aplicarle el spray protector CRC. ¿Se la agregamos?";
  } else if (selectedVehicle) {
    const matching = PRODUCTS_DATABASE.filter(p => p.compatibility.includes(selectedVehicle.brand + " " + selectedVehicle.model));
    if (matching.length > 0) {
      text = `¡Vaya, jefe! Viendo que anda en un ${selectedVehicle.brand} ${selectedVehicle.model} ${selectedVehicle.year} con motor ${selectedVehicle.engine}, le confirmo que tenemos en existencia ${matching.map(p => p.name.split(" ")[0]).join(", ")} 100% compatibles y listos para montar. ¿Por cuál pieza le gustaría empezar?`;
    } else {
      text = `¡Excelente nave ese ${selectedVehicle.brand} ${selectedVehicle.model} ${selectedVehicle.year}! Para ese motor ${selectedVehicle.engine}, le podemos adaptar de toque repuestos premium del catálogo como nuestras pastillas Brembo, aceite Castrol o bujías NGK de Iridio. Todo con la garantía indiscutible de Motored. ¿Qué repuesto le urge cotizar?`;
    }
  }

  return res.json({
    id: "chat_" + Date.now(),
    sender: "ia",
    text,
    timestamp: new Date().toLocaleTimeString("es-SV", { hour: '2-digit', minute: '2-digit' }),
    suggestedProduct
  });
});

// Vite middleware flow for full stack App
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite HMR middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode serving static files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Motored El Salvador Full-Stack server booted and listening on http://localhost:${PORT}`);
  });
}

startServer();
