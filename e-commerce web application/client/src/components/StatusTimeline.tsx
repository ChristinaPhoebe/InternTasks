import { ORDER_STATUS_LABELS, ORDER_FLOW, OrderStatus } from "../types";

export const StatusTimeline = ({ status }: { status: OrderStatus }) => {
  const currentIndex = ORDER_FLOW.indexOf(status);

  return (
    <ol className="flex items-center w-full">
      {ORDER_FLOW.map((step, index) => {
        const done = index <= currentIndex;
        const isLast = index === ORDER_FLOW.length - 1;
        return (
          <li
            key={step}
            className={`flex items-center ${isLast ? "" : "flex-1"}`}
          >
            <div className="flex flex-col items-center">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold border-2 transition ${
                  done
                    ? "bg-green-500 border-green-500 text-white"
                    : "bg-white border-slate-300 text-slate-400"
                }`}
              >
                {done ? (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={`mt-1 text-xs font-medium ${
                  done ? "text-slate-700" : "text-slate-400"
                }`}
              >
                {ORDER_STATUS_LABELS[step]}
              </span>
            </div>
            {!isLast && (
              <div
                className={`mx-2 h-0.5 flex-1 rounded ${
                  index < currentIndex ? "bg-green-500" : "bg-slate-200"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
};