const ORDER_STEPS = ['Placed', 'Processing', 'Shipped', 'Delivered'];

export default function OrderStatusTracker({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="status-tracker cancelled">
        <span>Cancelled</span>
      </div>
    );
  }

  const currentIndex = Math.max(ORDER_STEPS.indexOf(status), 0);

  return (
    <div className="status-tracker" aria-label={`Order status: ${status}`}>
      {ORDER_STEPS.map((step, index) => (
        <span className={index <= currentIndex ? 'complete' : ''} key={step}>
          {step}
        </span>
      ))}
    </div>
  );
}
