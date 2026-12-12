package com.mornfire.ymondf.mc.net;

import com.mornfire.ymondf.content.fragment.FragmentArticle;
import com.mornfire.ymondf.content.fragment.FragmentLibrary;
import com.mornfire.ymondf.core.ModId;
import com.mornfire.ymondf.mc.YmondfMod;
import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.network.chat.Component;
import net.minecraft.network.codec.ByteBufCodecs;
import net.minecraft.network.codec.StreamCodec;
import net.minecraft.network.protocol.common.custom.CustomPacketPayload;
import net.minecraft.server.level.ServerPlayer;
import net.neoforged.neoforge.network.PacketDistributor;
import net.neoforged.neoforge.network.handling.IPayloadContext;

public record FragmentRequestPayload(int number) implements CustomPacketPayload {
    public static final Type<FragmentRequestPayload> TYPE =
            new Type<>(net.minecraft.resources.ResourceLocation.fromNamespaceAndPath(ModId.MOD_ID,
                    "fragment_request"));

    public static final StreamCodec<RegistryFriendlyByteBuf, FragmentRequestPayload> STREAM_CODEC =
            StreamCodec.composite(ByteBufCodecs.VAR_INT, FragmentRequestPayload::number,
                    FragmentRequestPayload::new);

    @Override
    public Type<? extends CustomPacketPayload> type() {
        return TYPE;
    }

    public static void handle(FragmentRequestPayload payload, IPayloadContext context) {
        if (!(context.player() instanceof ServerPlayer player)) {
            return;
        }
        FragmentLibrary library = YmondfMod.services().get(FragmentLibrary.class);
        library.byNumber(payload.number()).ifPresent(article ->
                PacketDistributor.sendToPlayer(player, new FragmentOpenPayload(
                        article.number(), article.texture(),
                        Component.translatable(article.titleKey()),
                        Component.translatable(article.bodyKey()), true)));
    }
}
