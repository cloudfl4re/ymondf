package com.mornfire.ymondf.mc.net;

import com.mornfire.ymondf.core.ModId;
import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.ComponentSerialization;
import net.minecraft.network.codec.ByteBufCodecs;
import net.minecraft.network.codec.StreamCodec;
import net.minecraft.network.protocol.common.custom.CustomPacketPayload;
import net.neoforged.neoforge.network.handling.IPayloadContext;

public record FragmentOpenPayload(int number, int texture, Component title, Component body,
                                  boolean fromDossier) implements CustomPacketPayload {
    public static final Type<FragmentOpenPayload> TYPE =
            new Type<>(net.minecraft.resources.ResourceLocation.fromNamespaceAndPath(ModId.MOD_ID,
                    "fragment_open"));

    public static final StreamCodec<RegistryFriendlyByteBuf, FragmentOpenPayload> STREAM_CODEC =
            StreamCodec.composite(
                    ByteBufCodecs.VAR_INT, FragmentOpenPayload::number,
                    ByteBufCodecs.VAR_INT, FragmentOpenPayload::texture,
                    ComponentSerialization.STREAM_CODEC, FragmentOpenPayload::title,
                    ComponentSerialization.STREAM_CODEC, FragmentOpenPayload::body,
                    ByteBufCodecs.BOOL, FragmentOpenPayload::fromDossier,
                    FragmentOpenPayload::new);

    @Override
    public Type<? extends CustomPacketPayload> type() {
        return TYPE;
    }

    public static void handle(FragmentOpenPayload payload, IPayloadContext context) {
        context.enqueueWork(() -> FragmentViewer.Holder.open(payload.number(), payload.texture(),
                payload.title(), payload.body(), payload.fromDossier()));
    }
}
