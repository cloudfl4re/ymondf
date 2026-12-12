package com.mornfire.ymondf.content.archive;

import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.MutableComponent;
import net.minecraft.network.chat.Style;

public final class ArchivePages {

    public static final String CREDENTIAL = "TW9vbldlZ3RGaW54";
    public static final String OBSERVATION_LINE = "ymondf.dossier.observation";
    public static final String CREDENTIAL_LINE = "ymondf.dossier.credential";
    public static final String CREDENTIAL_UNLOCKED_LINE = "ymondf.dossier.credential.full";

    private static final String UNKNOWN_POINT = "—";
    private static final int TITLE_COLOR = 0x2E2A26;
    private static final int BODY_COLOR = 0x3A342C;

    public static Component transfer(BlockPos reception) {
        return Component.empty()
                .append(title("ymondf.dossier.transfer.title"))
                .append(nl())
                .append(nl())
                .append(field("ymondf.dossier.line.no", Component.literal("YMONDF-01")))
                .append(field("ymondf.dossier.line.source",
                        Component.translatable("ymondf.dossier.transfer.redacted")))
                .append(field("ymondf.dossier.line.receiver",
                        Component.translatable("ymondf.dossier.transfer.receiver")))
                .append(field("ymondf.dossier.line.point",
                        Component.literal(reception == null ? UNKNOWN_POINT : formatPos(reception))))
                .append(field("ymondf.dossier.line.status",
                        Component.translatable("ymondf.dossier.transfer.status")))
                .append(field("ymondf.dossier.line.manifest",
                        Component.translatable("ymondf.dossier.transfer.manifest")))
                .append(nl())

                .append(line("ymondf.dossier.transfer.note.1"))
                .append(line("ymondf.dossier.transfer.note.2"))
                .append(line("ymondf.dossier.transfer.note.3"))
                .append(nl())
                .append(line("ymondf.dossier.transfer.footer"));
    }

    public static Component observation() {
        return line(OBSERVATION_LINE);
    }

    public static Component windlessLead(boolean reached) {
        return line(reached ? "ymondf.dossier.four.reached" : "ymondf.dossier.four.before");
    }

    public static Component windlessRecord(boolean cleared) {
        return line(cleared ? "ymondf.dossier.five.after" : "ymondf.dossier.five.before");
    }

    public static Component credential(boolean full) {
        if (full) {
            return Component.translatable(CREDENTIAL_UNLOCKED_LINE, Component.literal(CREDENTIAL))
                    .withStyle(Style.EMPTY.withColor(BODY_COLOR));
        }
        String head = CREDENTIAL.substring(0, Math.min(6, CREDENTIAL.length()));
        return Component.translatable(CREDENTIAL_LINE, Component.literal(head + " ██████████"))
                .withStyle(Style.EMPTY.withColor(BODY_COLOR));
    }

    private static Component title(String key) {
        return Component.translatable(key).withStyle(Style.EMPTY.withColor(TITLE_COLOR));
    }

    private static Component field(String key, Component value) {
        return Component.translatable(key, value)
                .withStyle(Style.EMPTY.withColor(BODY_COLOR)).append(nl());
    }

    private static Component nl() {
        return Component.literal("\n");
    }

    private static String formatPos(BlockPos pos) {
        return pos.getX() + " " + pos.getY() + " " + pos.getZ();
    }

    private static MutableComponent line(String key) {
        return Component.translatable(key).withStyle(Style.EMPTY.withColor(BODY_COLOR));
    }

    private ArchivePages() {
    }
}
