function TabSwitcher({ tabs, activeTab, onChange }) {
  return (
    <div className="tab-switcher">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`tab-switcher__button ${activeTab === tab.id ? 'tab-switcher__button--active' : ''}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default TabSwitcher;
