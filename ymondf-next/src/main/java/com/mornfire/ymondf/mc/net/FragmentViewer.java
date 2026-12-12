package com.mornfire.ymondf.mc.net;

import net.minecraft.network.chat.Component;

public interface FragmentViewer {
    void open(int number, int texture, Component title, Component body, boolean fromDossier);

    final class Holder {
        private static volatile FragmentViewer viewer;

        public static void set(FragmentViewer value) {
            viewer = value;
        }

        public static boolean available() {
            return viewer != null;
        }

        public static void open(int number, int texture, Component title, Component body,
                                boolean fromDossier) {
            FragmentViewer current = viewer;
            if (current != null) {
                current.open(number, texture, title, body, fromDossier);
            }
        }

        private Holder() {
        }
    }
}
