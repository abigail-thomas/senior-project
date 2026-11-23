// shown inside a card when there isn't enough data for it
// the card keeps its heading and size; only its inside changes
function EmptyState({ icon, title, message }) {
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10 text-center text-text-secondary">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-bg">
                {icon}
            </span>
            <p className="text-sm font-medium text-text-primary">{title}</p>
            <p className="max-w-64 text-xs">{message}</p>
        </div>
    );
}

export default EmptyState;