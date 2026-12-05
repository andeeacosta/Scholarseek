const statusConfig = {

    eligible: {
        label: 'Eligible',
        badge: 'bg-green-100 text-green-700',
        bar: 'bg-green-500',
        text: 'text-green-700'
    },

    partial_match: {
        label: 'Partial Match',
        badge: 'bg-amber-100 text-amber-700',
        bar: 'bg-amber-500',
        text: 'text-amber-700'
    },

    ineligible: {
        label: 'Ineligible',
        badge: 'bg-red-100 text-red-700',
        bar: 'bg-red-500',
        text: 'text-red-700'
    },

    incomplete_profile: {
        label: 'Needs Information',
        badge: 'bg-blue-100 text-blue-700',
        bar: 'bg-blue-500',
        text: 'text-blue-700'
    },

    no_criteria: {
        label: 'Not Assessed',
        badge: 'bg-slate-100 text-slate-600',
        bar: 'bg-slate-400',
        text: 'text-slate-600'
    }
};

function MatchBadge({
    percentage,
    status
}) {

    const config =
        statusConfig[status] ||
        statusConfig.no_criteria;

    const hasScore =
        percentage !== null &&
        percentage !== undefined;

    const progress = Math.max(
        0,
        Math.min(100, Number(percentage) || 0)
    );

    return (

        <div className="space-y-3">

            <div className="flex flex-wrap
                            items-center
                            justify-between gap-2">

                <span className={`
                    px-3 py-1 rounded-full
                    text-xs font-semibold
                    ${config.badge}
                `}>

                    {config.label}

                </span>

                <span className={`
                    text-xl font-bold
                    ${config.text}
                `}>

                    {hasScore
                        ? `${progress}% Match`
                        : 'Not scored'}

                </span>

            </div>

            {hasScore && (

                <div
                    role="progressbar"
                    aria-label="Scholarship match percentage"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="w-full h-2.5
                               bg-slate-200
                               rounded-full overflow-hidden"
                >

                    <div
                        className={`
                            h-full rounded-full
                            transition-all
                            ${config.bar}
                        `}
                        style={{
                            width: `${progress}%`
                        }}
                    />

                </div>

            )}

        </div>

    );
}

export default MatchBadge;