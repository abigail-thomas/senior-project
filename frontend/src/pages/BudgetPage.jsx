function BudgetPage() {
	return (
		<main className="min-h-screen bg-bg px-6 py-12">
			<section className="mx-auto max-w-7xl">
				<header className="mb-10">
					<p className="mb-2 text-sm uppercase tracking-[0.2em] text-secondary">
						Workspace
					</p>
					<h1 className="mb-2">Budget</h1>
					<p className="max-w-2xl text-text-secondary">
						A place to bring your key information together.
					</p>
				</header>

				<div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{["Highlights", "Progress", "Updates"].map((title) => (
						<section
							key={title}
							className="rounded-xl border bg-white p-6"
						>
							<h2 className="mb-5 text-lg font-medium">{title}</h2>
							<div className="h-10 w-2/3 rounded-lg bg-bg" />
						</section>
					))}
				</div>

				<div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]">
					<section className="rounded-xl border bg-white p-6 sm:p-8">
						<h2 className="mb-6 text-2xl">Overview</h2>
						<div className="min-h-72 rounded-lg border border-dashed bg-bg/50" />
					</section>

					<div className="grid content-start gap-8">
						<section className="rounded-xl border bg-white p-6">
							<h2 className="mb-5 text-xl">Details</h2>
							<div className="grid gap-4">
								<div className="h-4 rounded bg-bg" />
								<div className="h-4 w-4/5 rounded bg-bg" />
								<div className="h-4 w-3/5 rounded bg-bg" />
							</div>
						</section>

						<section className="rounded-xl border bg-white p-6">
							<h2 className="mb-5 text-xl">Recent activity</h2>
							<div className="grid gap-4">
								<div className="h-12 rounded-lg bg-bg" />
								<div className="h-12 rounded-lg bg-bg" />
								<div className="h-12 rounded-lg bg-bg" />
							</div>
						</section>
					</div>
				</div>
			</section>
		</main>
	);
}

export default BudgetPage;
