"use client";

import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Sparkles } from "lucide-react";
import { useStore } from "./store-provider";

export function WhatsAppFloat() {
  const { settings } = useStore();
  const reduceMotion = useReducedMotion();
  const message = encodeURIComponent(
    "Hi Uniglow! Could you help me find a beauty product?",
  );

  return (
    <motion.a
      className="whatsapp-float"
      href={`https://wa.me/${settings.whatsapp_number}?text=${message}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with the Uniglow beauty team on WhatsApp"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
    >
      <span className="whatsapp-float-icon">
        <MessageCircle size={21} aria-hidden="true" />
        <Sparkles size={12} aria-hidden="true" />
      </span>
      <span className="whatsapp-float-copy">
        <strong>A little help?</strong>
        <small>Chat with our beauty team</small>
      </span>
    </motion.a>
  );
}
