package com.mornfire.ymondf.mc.config;

import net.neoforged.neoforge.common.ModConfigSpec;

public final class YmondfConfig {
    private static final ModConfigSpec.Builder BUILDER = new ModConfigSpec.Builder();

    public static final ModConfigSpec.DoubleValue WINDLESS_PUSH = BUILDER
            .comment("无风对玩家的持续推力（每 tick 施加的速度增量，越大越难靠近）")
            .defineInRange("windless.pushStrength", 0.024D, 0.0D, 0.2D);

    public static final ModConfigSpec.DoubleValue WINDLESS_BURST = BUILDER
            .comment("无风风阵炸开的击飞倍率")
            .defineInRange("windless.burstForce", 1.35D, 0.0D, 4.0D);

    public static final ModConfigSpec.IntValue WINDLESS_CONDENSE = BUILDER
            .comment("无风凝聚形态持续的 tick 数（可被玩家输出的窗口）")
            .defineInRange("windless.condenseTicks", 90, 20, 400);

    public static final ModConfigSpec.IntValue ULTIMATE_LEAD = BUILDER
            .comment("月神大招的实机起手时长（tick），到期结算范围伤害")
            .defineInRange("moon.ultimateLeadTicks", 70, 10, 300);

    public static final ModConfigSpec.IntValue CUTSCENE_WATCHDOG = BUILDER
            .comment("过场看门狗相对 duration 的余量（tick），超时强制结束")
            .defineInRange("cutscene.watchdogMargin", 200, 20, 2000);

    public static final ModConfigSpec.DoubleValue MUSIC_VOLUME = BUILDER
            .comment("模组自带音乐的基准音量（0–1）")
            .defineInRange("audio.musicVolume", 0.65D, 0.0D, 1.0D);

    public static final ModConfigSpec SPEC = BUILDER.build();

    private YmondfConfig() {
    }
}
