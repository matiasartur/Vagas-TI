import { motion } from "motion/react";

import { IS_STATIC_SITE } from "../config.js";

const SOURCES = ["Gupy", "Programathor", "GitHub"];
const UPDATE_NOTE = IS_STATIC_SITE ? " As vagas são atualizadas automaticamente todos os dias." : "";

function Hero() {
  return (
    <motion.section
      className="hero"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <h1>
        Encontre seu <span className="gradient-text">estágio em TI</span> e leve tudo para uma planilha
      </h1>
      <p>
        Vagas de estágio e júnior coletadas de {SOURCES.join(", ")}, filtradas pelas suas palavras-chave e
        prontas para exportar.{UPDATE_NOTE}
      </p>
    </motion.section>
  );
}

export default Hero;
