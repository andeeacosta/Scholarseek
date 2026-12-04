import {
    CheckCircle2,
    UserRound
} from 'lucide-react';

function ProfileProgress({ percentage = 0 }) {

    const progress = Math.max(
        0,
        Math.min(100, Number(percentage) || 0)
    );

    return (

        <div className="bg-white border
                        border-slate-200 rounded-2xl
                        p-6 shadow-sm">

            <div className="flex items-center
                            justify-between mb-4">

                <div className="flex items-center gap-3">

                    <div className="bg-indigo-100
                                    text-indigo-600
                                    p-3 rounded-xl">

                        <UserRound size={24} />

                    </div>

                    <div>

                        <h2 className="font-bold
                                       text-slate-900">
                            Profile Completeness
                        </h2>

                        <p className="text-sm
                                      text-slate-500">
                            Improve your scholarship matches
                        </p>

                    </div>

                </div>

                <span className="text-2xl font-bold
                                 text-indigo-600">

                    {progress}%

                </span>

            </div>

            <div
                role="progressbar"
                aria-label="Profile completeness"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-full h-3 bg-slate-200
                           rounded-full overflow-hidden"
            >

                <div
                    className={
                        `h-full rounded-full
                         transition-all duration-500
                         ${progress === 100
                            ? 'bg-green-500'
                            : 'bg-indigo-600'}`
                    }
                    style={{
                        width: `${progress}%`
                    }}
                />

            </div>

            {progress === 100 ? (

                <div className="flex items-center gap-2
                                text-green-600 text-sm mt-4">

                    <CheckCircle2 size={18} />

                    Your profile is complete!

                </div>

            ) : (

                <p className="text-sm text-slate-500 mt-4">

                    Complete your academic, financial,
                    and location information to receive
                    more relevant scholarship recommendations.

                </p>

            )}

        </div>

    );
}

export default ProfileProgress;