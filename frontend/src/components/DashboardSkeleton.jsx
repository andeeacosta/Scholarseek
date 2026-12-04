function DashboardSkeleton() {

    return (

        <div
            className="space-y-8 animate-pulse"
            role="status"
            aria-label="Loading dashboard"
        >

            <div>

                <div className="h-8 bg-slate-200
                                rounded-lg w-64" />

                <div className="h-4 bg-slate-200
                                rounded mt-3 w-80 max-w-full" />

            </div>

            <div className="grid grid-cols-1
                            sm:grid-cols-2
                            xl:grid-cols-3 gap-5">

                {Array.from({ length: 6 }).map((_, index) => (

                    <div
                        key={index}
                        className="bg-white border
                                   border-slate-200
                                   rounded-2xl p-6"
                    >

                        <div className="w-12 h-12
                                        bg-slate-200
                                        rounded-xl" />

                        <div className="h-4 w-32
                                        bg-slate-200
                                        rounded mt-5" />

                        <div className="h-8 w-16
                                        bg-slate-200
                                        rounded mt-3" />

                    </div>

                ))}

            </div>

            <div className="bg-white border
                            border-slate-200
                            rounded-2xl p-6">

                <div className="h-6 w-48
                                bg-slate-200
                                rounded mb-6" />

                <div className="space-y-5">

                    {[90, 70, 55, 35].map(width => (

                        <div
                            key={width}
                            className="h-7 bg-slate-200
                                       rounded"
                            style={{
                                width: `${width}%`
                            }}
                        />

                    ))}

                </div>

            </div>

            <div className="bg-white border
                            border-slate-200
                            rounded-2xl p-6 space-y-4">

                <div className="h-6 w-48
                                bg-slate-200 rounded" />

                {[1, 2, 3, 4].map(item => (

                    <div
                        key={item}
                        className="h-12 bg-slate-100
                                   rounded-lg"
                    />

                ))}

            </div>

        </div>

    );
}

export default DashboardSkeleton;