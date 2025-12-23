import { Shield, Clock, CreditCard, Headphones } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Safe & Secure',
    description: 'All buses are sanitized and verified for your safety',
  },
  {
    icon: Clock,
    title: 'On-Time Guarantee',
    description: 'Get refund if your bus is delayed by more than 30 minutes',
  },
  {
    icon: CreditCard,
    title: 'Easy Payments',
    description: 'Multiple payment options with instant confirmation',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Our support team is always ready to help you',
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Why Choose <span className="text-gradient">BusGo</span>?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We make bus travel easy, comfortable, and affordable for everyone.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-glow">
                <feature.icon className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
