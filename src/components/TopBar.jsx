import {
            <button
            type="button"
            onClick={onToggleMobileAnalyst}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 lg:hidden"
          >
            <Bot className="h-3.5 w-3.5 text-teal-400" />
            AI Analyst
          </button>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1600px] items-center justify-between border-t border-slate-100 px-5 sm:px-8">
        <nav className="flex gap-6 overflow-x-auto" aria-label="Workspace Tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 py-3 text-xs font-semibold transition sm:text-sm ${
                  isActive
                    ? 'border-teal-600 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </nav>
        <span className="hidden text-xs text-slate-400 md:inline">
          Cutoff: {EVENT_META.paymentDeadlineLabel}
        </span>
      </div>
    </header>
  );
}
