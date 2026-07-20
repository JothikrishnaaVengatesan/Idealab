import InnovationForm from '@/components/public/InnovationForm'
import { motion } from 'framer-motion'
import { Lightbulb } from 'lucide-react'

export default function SubmitPage() {
  return (
    <div className="pt-24">
      <section className="section-container">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-cyan/20 to-neon-blue/20 flex items-center justify-center mx-auto mb-4 border border-neon-cyan/10">
            <Lightbulb className="w-8 h-8 text-neon-cyan" />
          </div>
          <h1 className="section-title mb-2">Submit Your <span className="gradient-text">Innovation</span></h1>
          <p className="section-subtitle mx-auto">Share your innovative idea with us. Our team will review it and provide feedback.</p>
        </motion.div>
        <InnovationForm />
      </section>
    </div>
  )
}
