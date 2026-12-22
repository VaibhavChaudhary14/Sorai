package com.sorai.app;

import android.app.AppOpsManager;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Process;
import android.provider.Settings;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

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
            Intent fallback = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
            fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(fallback);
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
        UsageEvents usageEvents = usm.queryEvents(startTime, endTime);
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
        ret.put("events", eventsArr);
        ret.put("stats", statsArr);
        ret.put("apps", appsMap);
        call.resolve(ret);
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
