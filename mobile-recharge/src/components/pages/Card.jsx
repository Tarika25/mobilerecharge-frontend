const Card = ({ children, className = '', hover = false }) => {
  const hoverClasses = hover ? 'hover:shadow-xl transition-shadow duration-300' : '';
  return (
    <div className={`bg-white rounded-2xl shadow-lg border border-gray-100 ${hoverClasses} ${className}`}>
      {children}
    </div>
  );
};

const CardHeader = ({ children, className = '' }) => (
  <div className={`p-6 border-b border-gray-100 ${className}`}>
    {children}
  </div>
);

const CardBody = ({ children, className = '' }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);

Card.Header = CardHeader;
Card.Body = CardBody;

export default Card;