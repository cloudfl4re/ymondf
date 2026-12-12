package com.mornfire.ymondf.client;

import com.mojang.blaze3d.vertex.PoseStack;
import com.mornfire.ymondf.core.ModId;
import com.mornfire.ymondf.mc.registry.ModItems;
import net.minecraft.client.renderer.BlockEntityWithoutLevelRenderer;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemDisplayContext;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.client.extensions.common.IClientItemExtensions;
import net.neoforged.neoforge.client.extensions.common.RegisterClientExtensionsEvent;
import software.bernie.geckolib.animatable.GeoItem;
import software.bernie.geckolib.animatable.instance.AnimatableInstanceCache;
import software.bernie.geckolib.animation.AnimatableManager;
import software.bernie.geckolib.animation.AnimationController;
import software.bernie.geckolib.animation.RawAnimation;
import software.bernie.geckolib.model.GeoModel;
import software.bernie.geckolib.renderer.GeoItemRenderer;
import software.bernie.geckolib.util.GeckoLibUtil;

public final class MoonPhaseItemRenderer extends GeoItemRenderer<MoonPhaseItemRenderer.ProxyItem> {
    private static final ProxyItem PROXY = new ProxyItem();
    private static final ItemStack PROXY_STACK = new ItemStack(PROXY);

    private static final IClientItemExtensions EXTENSION = new IClientItemExtensions() {
        private MoonPhaseItemRenderer renderer;

        @Override
        public BlockEntityWithoutLevelRenderer getCustomRenderer() {
            if (this.renderer == null) {
                this.renderer = new MoonPhaseItemRenderer();
            }
            return this.renderer;
        }
    };

    public MoonPhaseItemRenderer() {
        super(new Model());
        this.withScale(0.5F);
    }

    public static void register(RegisterClientExtensionsEvent event) {
        event.registerItem(EXTENSION, ModItems.MOON_PHASE_DISC.get());
    }

    @Override
    public void renderByItem(ItemStack stack, ItemDisplayContext context, PoseStack pose,
                             MultiBufferSource buffer, int light, int overlay) {
        super.renderByItem(PROXY_STACK, context, pose, buffer, light, overlay);
    }

    public static final class ProxyItem extends Item implements GeoItem {
        private final AnimatableInstanceCache cache = GeckoLibUtil.createInstanceCache(this);

        private ProxyItem() {
            super(new Item.Properties());
        }

        @Override
        public void registerControllers(AnimatableManager.ControllerRegistrar controllers) {
            controllers.add(new AnimationController<>(this, "pointer", 0,
                    state -> state.setAndContinue(
                            RawAnimation.begin().thenLoop("pointer_sweep"))));
        }

        @Override
        public AnimatableInstanceCache getAnimatableInstanceCache() {
            return this.cache;
        }
    }

    private static final class Model extends GeoModel<ProxyItem> {
        private static final ResourceLocation MODEL =
                ResourceLocation.fromNamespaceAndPath(ModId.MOD_ID, "geo/moon_phase.geo.json");
        private static final ResourceLocation TEXTURE =
                ResourceLocation.fromNamespaceAndPath(ModId.MOD_ID, "textures/item/moon_phase.png");
        private static final ResourceLocation ANIMATION =
                ResourceLocation.fromNamespaceAndPath(ModId.MOD_ID,
                        "animations/moon_phase.animation.json");

        @Override
        public ResourceLocation getModelResource(ProxyItem animatable) {
            return MODEL;
        }

        @Override
        public ResourceLocation getTextureResource(ProxyItem animatable) {
            return TEXTURE;
        }

        @Override
        public ResourceLocation getAnimationResource(ProxyItem animatable) {
            return ANIMATION;
        }
    }
}
