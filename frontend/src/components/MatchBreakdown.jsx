import {
    CheckCircle2,
    XCircle,
    AlertCircle,
    HelpCircle
} from 'lucide-react';

const fieldLabels = {
    school: 'School / University',
    course: 'Course',
    year_level: 'Year Level',
    gpa: 'GPA / GWA',
    grading_scale: 'Grading Scale',
    family_income: 'Annual Family Income',
    income_bracket: 'Income Bracket',
    location: 'City / Municipality',
    province: 'Province',
    region: 'Region'
};

const statusConfig = {

    met: {
        label: 'Requirement Met',
        icon: CheckCircle2,
        color: 'text-green-700',
        background: 'bg-green-50 border-green-200'
    },

    unmet: {
        label: 'Requirement Unmet',
        icon: XCircle,
        color: 'text-red-700',
        background: 'bg-red-50 border-red-200'
    },

    missing: {
        label: 'Missing Information',
        icon: AlertCircle,
        color: 'text-amber-700',
        background: 'bg-amber-50 border-amber-200'
    },

    unverified: {
        label: 'Needs Clarification',
        icon: HelpCircle,
        color: 'text-blue-700',
        background: 'bg-blue-50 border-blue-200'
    }
};

function MatchBreakdown({
    results = []
}) {

    if (results.length === 0) {

        return (
            <p className="text-slate-500">
                No structured eligibility criteria
                are available for this scholarship.
                Please check with the provider.
            </p>
        );
    }

    return (

        <div className="space-y-3">

            {results.map((criterion, index) => {

                const config =
                    statusConfig[criterion.status] ||
                    statusConfig.unverified;

                const Icon = config.icon;

                return (

                    <div
                        key={criterion.criterion_id || index}
                        className={`
                            border rounded-xl p-4
                            ${config.background}
                        `}
                    >

                        <div className="flex
                                        items-start gap-3">

                            <Icon
                                size={22}
                                className={`
                                    shrink-0 mt-1
                                    ${config.color}
                                `}
                            />

                            <div className="flex-1">

                                <div className="flex
                                                flex-wrap
                                                justify-between
                                                gap-2">

                                    <h3 className="font-semibold">

                                        {fieldLabels[
                                            criterion.field_name
                                        ] || criterion.field_name}

                                    </h3>

                                    <span className={`
                                        text-xs font-semibold
                                        ${config.color}
                                    `}>

                                        {config.label}

                                    </span>

                                </div>

                                <p className="text-sm
                                              text-slate-600 mt-2">

                                    {criterion.description}

                                </p>

                                <div className="grid
                                                grid-cols-1
                                                sm:grid-cols-2
                                                gap-3 mt-3 text-sm">

                                    <div>

                                        <p className="text-slate-500">
                                            Required Value
                                        </p>

                                        <p className="font-medium">

                                            {criterion.operator}{' '}
                                            {criterion.required_value}

                                        </p>

                                    </div>

                                    <div>

                                        <p className="text-slate-500">
                                            Your Information
                                        </p>

                                        <p className="font-medium">

                                            {criterion.student_value
                                                ?? 'Not provided'}

                                        </p>

                                    </div>

                                </div>

                                <p className={`
                                    text-sm mt-3
                                    ${config.color}
                                `}>

                                    {criterion.explanation}

                                </p>

                                <p className="text-xs
                                              text-slate-500 mt-3">

                                    {criterion.is_required
                                        ? 'Mandatory'
                                        : 'Preferred'}

                                    {' · Weight: '}

                                    {criterion.weight}

                                </p>

                            </div>

                        </div>

                    </div>

                );

            })}

        </div>

    );
}

export default MatchBreakdown;