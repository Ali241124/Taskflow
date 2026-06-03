import React from 'react';

const SettingsPage = () => (
  <div className="max-w-container-max mx-auto px-margin-desktop py-xl">
    <h2 className="font-headline-lg text-headline-lg mb-md">Settings</h2>
    <section className="bg-surface-container-lowest p-md rounded-xl border border-outline-variant mb-lg">
      <h3 className="font-headline-sm text-headline-sm mb-sm">Theme</h3>
      <div className="flex items-center gap-sm">
        <label className="flex items-center gap-xs">
          <input type="radio" name="theme" value="light" className="form-radio" defaultChecked />
          Light
        </label>
        <label className="flex items-center gap-xs">
          <input type="radio" name="theme" value="dark" className="form-radio" />
          Dark
        </label>
        <label className="flex items-center gap-xs">
          <input type="radio" name="theme" value="system" className="form-radio" />
          System
        </label>
      </div>
    </section>
    <section className="bg-surface-container-lowest p-md rounded-xl border border-outline-variant">
      <h3 className="font-headline-sm text-headline-sm mb-sm">Account Preferences</h3>
      <p className="font-body-md text-body-md text-on-surface-variant">Update your name, email, or password in the profile page.</p>
    </section>
  </div>
);

export default SettingsPage;
