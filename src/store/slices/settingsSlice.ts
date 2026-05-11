import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
  privacy: {
    share_location_with_contacts: number;
    show_on_map: number;
    hide_profile: number;
    usage_analytics: number;
  };
  notification: {
    push_notifications: number;
    vibration: number;
    silent_hours: number;
    sos_alerts: number;
    activity_reminders: number;
    contact_alerts: number;
  };
  sos: {
    sos_countdown: number;
    auto_send_sms: number;
    sound_alarm: number;
    vibration_feedback: number;
  };
  location: {
    location_active: number;
    background_tracking: number;
    high_accuracy_mode: number;
    wifi_assisted_location: number;
    battery_saver_mode: number;
    location_history: number;
  };
  messages: {
    warning_message: string;
    emergency_message: string;
    include_live_location: number;
    start_activity_message: string;
    auto_send_start_message: number;
    end_activity_message: string;
    auto_send_end_message: number;
  };
  loading: boolean;
  error: string | null;
}

const initialState: SettingsState = {
  privacy: {
    share_location_with_contacts: 1,
    show_on_map: 1,
    hide_profile: 0,
    usage_analytics: 1,
  },
  notification: {
    push_notifications: 1,
    vibration: 1,
    silent_hours: 1,
    sos_alerts: 1,
    activity_reminders: 1,
    contact_alerts: 1,
  },
  sos: {
    sos_countdown: 5,
    auto_send_sms: 1,
    sound_alarm: 1,
    vibration_feedback: 1,
  },
  location: {
    location_active: 1,
    background_tracking: 1,
    high_accuracy_mode: 0,
    wifi_assisted_location: 0,
    battery_saver_mode: 0,
    location_history: 1,
  },
  messages: {
    warning_message: 'I might need help. My current location is: {location}. Please check on me.',
    emergency_message: 'I need immediate help! My location: {location}. Please contact me or authorities immediately!',
    include_live_location: 1,
    start_activity_message: 'I am about to start my activity..."hi, letting you know I am going {activity_name}"',
    auto_send_start_message: 1,
    end_activity_message: 'Hi, I am now finished, thank you for watching over me',
    auto_send_end_message: 1,
  },
  loading: false,
  error: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateSettingsRequest: (state, action: PayloadAction<any>) => {
      state.loading = true;
      state.error = null;
    },
    updateMessageSettingsRequest: (state, action: PayloadAction<any>) => {
      state.loading = true;
      state.error = null;
    },
    updateSettingsSuccess: (state, action: PayloadAction<any>) => {
      state.loading = false;
      // Merge new settings into state
      const { category, settings } = action.payload;
      if (category && settings) {
        (state as any)[category] = { ...(state as any)[category], ...settings };
      }
    },
    updateSettingsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    // Optionally local update for immediate UI feedback
    setLocalSettings: (state, action: PayloadAction<any>) => {
        const { category, settings } = action.payload;
        if (category && settings) {
            (state as any)[category] = { ...(state as any)[category], ...settings };
        }
    },
    syncAllSettings: (state, action: PayloadAction<any>) => {
        const settings = action.payload;
        if (settings) {
            const categories = ['privacy', 'notification', 'sos', 'location', 'messages'];
            
            // Check if settings are nested (i.e. have category keys)
            const isNested = categories.some(cat => settings[cat] !== undefined);

            categories.forEach(cat => {
                const normalizedSettings = { ...(state as any)[cat] };
                let hasUpdate = false;

                if (isNested && settings[cat]) {
                    Object.keys(settings[cat]).forEach(key => {
                        const val = settings[cat][key];
                        normalizedSettings[key] = (val === "1" || val === 1) ? 1 : (val === "0" || val === 0) ? 0 : val;
                        hasUpdate = true;
                    });
                } else if (!isNested) {
                    // Try to extract from flat object
                    Object.keys(normalizedSettings).forEach(key => {
                        if (settings[key] !== undefined) {
                            const val = settings[key];
                            normalizedSettings[key] = (val === "1" || val === 1) ? 1 : (val === "0" || val === 0) ? 0 : val;
                            hasUpdate = true;
                        }
                    });
                }

                if (hasUpdate) {
                    (state as any)[cat] = normalizedSettings;
                }
            });
        }
    }
  },
  extraReducers: (builder) => {
    // Clear user-specific settings state completely during sign-out
    builder.addCase('LOGOUT_SUCCESS', () => {
      // return initialState to wipe the slate clean
      return initialState;
    });
  }
});

export const {
  updateSettingsRequest,
  updateMessageSettingsRequest,
  updateSettingsSuccess,
  updateSettingsFailure,
  setLocalSettings,
  syncAllSettings
} = settingsSlice.actions;


export default settingsSlice.reducer;
