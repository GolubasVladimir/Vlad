import { motion } from 'framer-motion';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQ = () => {
  const faqs = [
    {
      question: 'How is the price for my device determined?',
      answer:
        'Our pricing algorithm considers the device model, storage capacity, condition, and current market demand. We update prices daily to ensure you get a fair and competitive offer.',
    },
    {
      question: 'Is shipping really free?',
      answer:
        'Yes! Once you accept our offer, we email you a prepaid shipping label. Just pack your device securely and drop it off at any authorized shipping location.',
    },
    {
      question: 'How long does payment take?',
      answer:
        'After we receive and verify your device, payment is typically processed within 1-2 business days. You can choose PayPal, bank transfer, or check.',
    },
    {
      question: 'What if my device condition is different than stated?',
      answer:
        "If the condition differs from what was described, we'll send you a revised offer. You can accept the new price or have us return your device free of charge.",
    },
    {
      question: 'Do you accept devices with cracked screens?',
      answer:
        "Yes! We accept devices in all conditions, including those with cracked screens. Just select 'Poor' condition when getting your quote, and we'll factor that into the price.",
    },
    {
      question: 'Should I factory reset my device before sending?',
      answer:
        'Yes, please back up your data and factory reset your device before shipping. Also, make sure to disable any activation locks (like Find My iPhone) and remove your SIM card.',
    },
  ];

  return (
    <section id="faq" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Got questions? We've got answers
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card rounded-2xl border border-border/50 px-6 overflow-hidden shadow-card data-[state=open]:shadow-glow transition-shadow duration-300"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:no-underline py-6">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQ;
