package com.sorai.app;

import android.app.AppOpsManager;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Build;
import android.os.CancellationSignal;
import android.os.Process;
import android.provider.Settings;

import androidx.annotation.NonNull;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "UsageStats")
public class UsageStatsPlugin extends Plugin {

    private boolean checkUsageAccess() {
        Context ctx = getContext();
        AppOpsManager appOps = (AppOpsManager) ctx.getSystemService(Context.APP_OPS_SERVICE);
        if (appOps == null) return false;
        int mode;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            mode = appOps.unsafeCheckOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                ctx.getPackageName()
            );
        } else {
            mode = appOps.checkOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                ctx.getPackageName()
            );
        }
        return mode == AppOpsManager.MODE_ALLOWED;
    }

    @PluginMethod
    public void hasUsagePermission(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("granted", checkUsageAccess());
        call.resolve(ret);
    }

    @PluginMethod
    public void openUsageAccessSettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
            intent.setData(Uri.fromParts("package", getContext().getPackageName(), null));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
        } catch (Exception e) {
            try {
                Intent fallback = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
                fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(fallback);
            } catch (Exception ex) {
                call.reject("Unable to open Usage Access settings", ex);
                return;
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void getUsageData(PluginCall call) {
        if (!checkUsageAccess()) {
            JSObject denied = new JSObject();
            denied.put("granted", false);
            denied.put("events", new JSArray());
            denied.put("stats", new JSArray());
            denied.put("apps", new JSObject());
            call.resolve(denied);
            return;
        }

        long now = System.currentTimeMillis();
        long startTime = call.getLong("startTime", now - 24L * 60L * 60L * 1000L);
        long endTime = call.getLong("endTime", now);

        UsageStatsManager usm = (UsageStatsManager) getContext().getSystemService(Context.USAGE_STATS_SERVICE);
        if (usm == null) {
            call.reject("UsageStatsManager unavailable");
            return;
        }

        PackageManager pm = getContext().getPackageManager();
        Map<String, String> appNames = new HashMap<>();

        JSArray eventsArr = new JSArray();
        // Include a 6-hour lookback so sessions/screen state crossing midnight into startTime are preserved
        long lookbackStart = Math.max(0L, startTime - 6L * 60L * 60L * 1000L);
        UsageEvents usageEvents = usm.queryEvents(lookbackStart, endTime);
        UsageEvents.Event event = new UsageEvents.Event();
        while (usageEvents != null && usageEvents.hasNextEvent()) {
            usageEvents.getNextEvent(event);
            String pkg = event.getPackageName();
            if (pkg == null) continue;

            if (!appNames.containsKey(pkg)) {
                appNames.put(pkg, resolveAppName(pm, pkg));
            }

            JSObject evObj = new JSObject();
            evObj.put("packageName", pkg);
            evObj.put("eventType", event.getEventType());
            evObj.put("timeStamp", event.getTimeStamp());
            evObj.put("className", event.getClassName() != null ? event.getClassName() : "");
            eventsArr.put(evObj);
        }

        JSArray statsArr = new JSArray();
        List<UsageStats> statsList = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startTime, endTime);
        if (statsList != null) {
            for (UsageStats us : statsList) {
                if (us.getTotalTimeInForeground() <= 0) continue;
                String pkg = us.getPackageName();
                if (!appNames.containsKey(pkg)) {
                    appNames.put(pkg, resolveAppName(pm, pkg));
                }
                JSObject stObj = new JSObject();
                stObj.put("packageName", pkg);
                stObj.put("totalTimeInForeground", us.getTotalTimeInForeground());
                stObj.put("lastTimeUsed", us.getLastTimeUsed());
                stObj.put("firstTimeStamp", us.getFirstTimeStamp());
                stObj.put("lastTimeStamp", us.getLastTimeStamp());
                statsArr.put(stObj);
            }
        }

        JSObject appsMap = new JSObject();
        for (Map.Entry<String, String> entry : appNames.entrySet()) {
            appsMap.put(entry.getKey(), entry.getValue());
        }

        JSObject ret = new JSObject();
        ret.put("granted", true);
        ret.put("startTime", startTime);
        ret.put("endTime", endTime);
        ret.put("launcherPackage", getLauncherPackage(pm));
        ret.put("events", eventsArr);
        ret.put("stats", statsArr);
        ret.put("apps", appsMap);
        call.resolve(ret);
    }

    @PluginMethod
    public void signInWithGoogleNative(PluginCall call) {
        String webClientId = call.getString("webClientId", "");
        if (webClientId == null || webClientId.isEmpty()) {
            call.reject("Missing Google Web Client ID");
            return;
        }
        try {
            final long startedAt = System.currentTimeMillis();
            CredentialManager credentialManager = CredentialManager.create(getActivity());
            GetSignInWithGoogleOption option = new GetSignInWithGoogleOption.Builder(webClientId).build();
            GetCredentialRequest request = new GetCredentialRequest.Builder()
                .addCredentialOption(option)
                .build();

            credentialManager.getCredentialAsync(
                getActivity(),
                request,
                new CancellationSignal(),
                Executors.newSingleThreadExecutor(),
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override
                    public void onResult(GetCredentialResponse result) {
                        Credential cred = result.getCredential();
                        if (cred instanceof CustomCredential &&
                            cred.getType().equals(GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL)) {
                            try {
                                GoogleIdTokenCredential googleCred = GoogleIdTokenCredential.createFrom(cred.getData());
                                JSObject ret = new JSObject();
                                ret.put("idToken", googleCred.getIdToken());
                                call.resolve(ret);
                                return;
                            } catch (Exception e) {
                                call.reject("Failed to parse Google ID token", e);
                                return;
                            }
                        }
                        call.reject("Unsupported credential type");
                    }

                    @Override
                    public void onError(@NonNull GetCredentialException e) {
                        long elapsed = System.currentTimeMillis() - startedAt;
                        if (e instanceof GetCredentialCancellationException && elapsed >= 600) {
                            call.reject("CANCELLED", e);
                        } else {
                            call.reject("NATIVE_AUTH_FAILED: " + e.getMessage(), e);
                        }
                    }
                }
            );
        } catch (Exception e) {
            call.reject("NATIVE_AUTH_FAILED: " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void openExternalUrl(PluginCall call) {
        String url = call.getString("url", "");
        if (url == null || !url.startsWith("https://")) {
            call.reject("Invalid OAuth URL");
            return;
        }
        try {
            CustomTabsIntent customTabsIntent = new CustomTabsIntent.Builder()
                .setShowTitle(true)
                .build();
            customTabsIntent.launchUrl(getActivity(), Uri.parse(url));
            call.resolve();
        } catch (Exception e) {
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
                call.resolve();
            } catch (Exception ex) {
                call.reject("Could not open browser", ex);
            }
        }
    }

    private String getLauncherPackage(PackageManager pm) {
        try {
            Intent homeIntent = new Intent(Intent.ACTION_MAIN);
            homeIntent.addCategory(Intent.CATEGORY_HOME);
            ResolveInfo info = pm.resolveActivity(homeIntent, PackageManager.MATCH_DEFAULT_ONLY);
            if (info != null && info.activityInfo != null) {
                return info.activityInfo.packageName;
            }
        } catch (Exception ignored) {
        }
        return "";
    }

    private String resolveAppName(PackageManager pm, String packageName) {
        try {
            ApplicationInfo info = pm.getApplicationInfo(packageName, 0);
            CharSequence label = pm.getApplicationLabel(info);
            return label != null ? label.toString() : packageName;
        } catch (Exception e) {
            return packageName;
        }
    }
}
