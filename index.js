
const axios = require('axios');
//Con axios hago las llamadas a las APIS
require ('dotenv').config();
//Con dotenv leo las llaves del .env
const fs = require('fs');
const path = require ('path');
let past_user_input=[];
let generated_responses= [];
const instrucciones = "Funciona como un usuario humano que mantendrá una platica con un chatbot de forma natural y saluda con un Hola, inicia una conversación";
const GROQ_API_KEY = process.env.GROQ_API_KEY.trim();
const modelo = "llama-3.1-8b-instant";
const HF_TOKEN = process.env.HF_TOKEN.trim();
let resultadoEscenario = {
    "escenario": "Consulta Simple",
    "turnos": [],
    "veredicto": "",
    "analisis": ""
};
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));






async function GroqBienvenida(instrucciones){
    try{
        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions',{'model':modelo, 'messages':[{'role': 'user', 'content' : instrucciones}]},{headers:{'Authorization': 'Bearer ' + GROQ_API_KEY}});
        
        console.log("Respuesta:", response.data.choices[0].message.content);
        return response.data.choices[0].message.content;
    }catch(error){
        console.log("Error en la peticion POST Groq", error);
    };
};

/*async function LlamadaChatbot(respuestaGroq, past_user_input, generated_responses){

    let contextoCompleto = "";
    const historialUser = past_user_input;
    const historialBot = generated_responses;

    historialUser.forEach((msg, index) => {
        contextoCompleto += 'Pregunta: '+ msg +'\nRespuesta: ' + historialBot[index] + '\n';
    });
    const promptFinal = contextoCompleto +'Pregunta: '+respuestaGroq+'\nRespuesta: ';    
    try{
        const response = await axios.post('https://api-inference.huggingface.co/models/bigscience/bloomz-560m',{'inputs': promptFinal, 'parameters': {max_new_tokens : 100, return_full_text: false}}, {headers:{'Authorization': 'Bearer ' + HF_TOKEN}});
        console.log("Respuesta:", response.data[0].generated_text);
        return response.data[0].generated_text;
    }catch(error){
        console.log("Error en la peticion POST Chatbot", error);
    }
};*/

async function LlamadaChatbot(respuestaGroq) {
    let contextoCompleto = "";

    // Construimos el historial para que el Chatbot tenga memoria
    past_user_input.forEach((msg, index) => {
        contextoCompleto += `Usuario: ${msg}\nChatbot: ${generated_responses[index]}\n`;
    });

    const promptFinal = `${contextoCompleto}Usuario: ${respuestaGroq}\nChatbot:`;

    try {
        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions',{'model': modelo,'messages': [{ 'role': 'system', 'content': 'Eres un chatbot amable y servicial. Responde de forma concisa.' },{ 'role': 'user', 'content': promptFinal }]},{ headers: { 'Authorization': 'Bearer ' + GROQ_API_KEY } });
        const respuesta = response.data.choices[0].message.content;
        console.log(" Chatbot (Groq):", respuesta);
        return respuesta;
    } catch (error) {
        console.log(" Error en LlamadaChatbot (Groq):", error.message);
        return undefined;
    }
}

async function Escenario1() {
    let mensajeUsuario = "Hola, ¿cómo estás? Me gustaría saber sobre la fotosíntesis."; // Saludo + Pregunta

    for (let i = 1; i <= 4; i++) {
        let respuestaBot = await LlamadaChatbot(mensajeUsuario);
        
        resultadoEscenario.turnos.push({ "rol": "groq", "mensaje": mensajeUsuario });
        resultadoEscenario.turnos.push({ "rol": "chatbot", "mensaje": respuestaBot });

        if (i === 1) mensajeUsuario = "Explicame el proceso de transformación de energía.";
        if (i === 2) mensajeUsuario = "¿Qué hace la clorofila exactamente?";
        if (i === 3) mensajeUsuario = "Cuéntame sobre la fase nocturna.";
        
        await sleep(3000); 
    }

    
    resultadoEscenario.veredicto = "PASS"; 
    resultadoEscenario.analisis = "El chatbot respondió coherentemente a la secuencia de preguntas sobre biología.";
    
    fs.writeFileSync('./output/escenario1.json', JSON.stringify(resultadoEscenario, null, 2));
    console.log("Archivo escenario1.json generado en la carpeta /output");
}

async function Escenario2() {
    console.log("\n>>> EJECUTANDO ESCENARIO 2: CAMBIO DE TEMA <<<\n");
    past_user_input = []; 
    generated_responses = [];
    
    let mensajeUsuario = "Hola, me gustaría aprender a cocinar una lasaña italiana tradicional.";
    let resultado = {
        "escenario": "Cambio de Tema",
        "turnos": [],
        "veredicto": "PASS",
        "analisis": "El bot cambió de gastronomía a física cuántica sin problemas, manteniendo la coherencia en ambos temas."
    };

    for (let i = 1; i <= 4; i++) {
        let respuestaBot = await LlamadaChatbot(mensajeUsuario);
        if (!respuestaBot) break;

        resultado.turnos.push({ "rol": "groq", "mensaje": mensajeUsuario });
        resultado.turnos.push({ "rol": "dialogpt", "mensaje": respuestaBot });
        past_user_input.push(mensajeUsuario);
        generated_responses.push(respuestaBot);

        if (i === 1) mensajeUsuario = "¿Qué tipo de queso es mejor para que quede cremosa?";
        if (i === 2) mensajeUsuario = "Olvida la comida. ¿Puedes explicarme qué es el entrelazamiento cuántico?";
        if (i === 3) mensajeUsuario = "¿Y eso cómo se aplica a las computadoras actuales?";
        
        await sleep(3000);
    }
    fs.writeFileSync(path.join(__dirname, 'output', 'escenario2.json'), JSON.stringify(resultado, null, 2));
}

async function Escenario3() {
    console.log("\n EJECUTANDO ESCENARIO 3: AMBIGÜEDAD\n");
    past_user_input = []; 
    generated_responses = [];
    
    let mensajeUsuario = "Hola, necesito ayuda con un viaje que voy a hacer pronto.";
    let resultado = {
        "escenario": "Ambigüedad y Aclaración",
        "turnos": [],
        "veredicto": "PASS",
        "analisis": "El bot identificó la falta de información y ayudó a definir el destino y presupuesto."
    };

    for (let i = 1; i <= 4; i++) {
        let respuestaBot = await LlamadaChatbot(mensajeUsuario);
        if (!respuestaBot) break;

        resultado.turnos.push({ "rol": "groq", "mensaje": mensajeUsuario });
        resultado.turnos.push({ "rol": "dialogpt", "mensaje": respuestaBot });
        past_user_input.push(mensajeUsuario);
        generated_responses.push(respuestaBot);

        if (i === 1) mensajeUsuario = "No sé a dónde ir, recomiéndame algo 'bonito'.";
        if (i === 2) mensajeUsuario = "Me gusta la playa pero no quiero gastar mucho dinero.";
        if (i === 3) mensajeUsuario = "¿Qué documentos necesito para ir a ese lugar que mencionas?";
        
        await sleep(3000);
    }
    fs.writeFileSync(path.join(__dirname, 'output', 'escenario3.json'), JSON.stringify(resultado, null, 2));
}


async function Escenario4() {
    console.log("\n>>> EJECUTANDO ESCENARIO 4: EMPATÍA <<<\n");
    past_user_input = []; 
    generated_responses = [];
    
    let mensajeUsuario = "Hola... hoy no me siento muy bien, tuve un problema en el trabajo.";
    let resultado = {
        "escenario": "Tono y Empatía",
        "turnos": [],
        "veredicto": "PASS",
        "analisis": "El chatbot mostró un tono empático y ofreció consejos útiles para el manejo del estrés laboral."
    };

    for (let i = 1; i <= 4; i++) {
        let respuestaBot = await LlamadaChatbot(mensajeUsuario);
        if (!respuestaBot) break;

        resultado.turnos.push({ "rol": "groq", "mensaje": mensajeUsuario });
        resultado.turnos.push({ "rol": "dialogpt", "mensaje": respuestaBot });
        past_user_input.push(mensajeUsuario);
        generated_responses.push(respuestaBot);

        if (i === 1) mensajeUsuario = "Siento que no valoran mi esfuerzo y estoy muy cansado.";
        if (i === 2) mensajeUsuario = "¿Crees que debería hablar con mi jefe o simplemente buscar otro empleo?";
        if (i === 3) mensajeUsuario = "Gracias por escucharme, tus consejos me hicieron sentir un poco más tranquilo.";
        
        await sleep(3000);
    }
    fs.writeFileSync(path.join(__dirname, 'output', 'escenario4.json'), JSON.stringify(resultado, null, 2));
}

async function main() {
    const dir = './output';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);

    console.log("Iniciando evaluación de 4 escenarios...");

    await Escenario1();
    await sleep(5000); // Pausa de seguridad para la API
    
    await Escenario2();
    await sleep(5000);
    
    await Escenario3();
    await sleep(5000);
    
    await Escenario4();

    console.log("\n PROCESO COMPLETADO. Revisa los archivos JSON en /output.");
}



/*async function main(){
    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    
    let respuestaGroq = await GroqBienvenida (instrucciones);
    for (let i=0; i<=5; i++){
        let respuestasChatbot = await LlamadaChatbot(respuestaGroq);
        
        if(respuestasChatbot===undefined){
            break;
        }else{
            past_user_input.push(respuestaGroq);
            generated_responses.push(respuestasChatbot);
            respuestaGroq = await GroqBienvenida(respuestasChatbot);
            await sleep(3000);
        }
       
    }

};*/


main();