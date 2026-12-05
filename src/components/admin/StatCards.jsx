import { motion } from "framer-motion";

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  index = 0,
  warning = false,
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 15,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.4,
        delay: index * 0.08,
      }}
      className="bg-white border border-gray-200 rounded-xl p-6"
    >

      <div className="flex items-start justify-between gap-4">

        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div
          className={`w-11 h-11 rounded-lg flex items-center justify-center ${
            warning
              ? "bg-amber-50 text-amber-600"
              : "bg-sand text-mocha"
          }`}
        >
          {Icon && (
            <Icon
              size={22}
              strokeWidth={1.5}
            />
          )}
        </div>

      </div>

      <h2 className="text-3xl font-bold tracking-tight text-onyx mt-4">
        {value}
      </h2>

      <p className="mt-3 text-xs text-gray-400">
        {description}
      </p>

    </motion.div>
  );
}