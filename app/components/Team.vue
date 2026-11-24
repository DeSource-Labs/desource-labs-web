<template>
  <section class="team">
    <div class="team__members">
      <TeamMember v-for="member in members" :key="member.title" :member="member" />
    </div>
    <div class="team__main-content">
      <Text class="team__title h4" text="The Team Behind the Craft" tag="h2" />
      <Text
        class="team__description p1"
        text="A collective of 14+ engineers, designers, and strategists with deep expertise across blockchain, AI, and modern web architecture."
        :bold="[[3, 7]]"
      />
    </div>
    <div class="team__additional-content">
      <Text
        class="team__description p1"
        text="We've built production systems for ambitious projects — from NFT marketplaces to voice AI launchpads to cross-chain infrastructure. Real solutions, deployed and trusted."
      />
      <Text
        class="team__description p1"
        text="Every project benefits from this collective experience, paired with an obsessive attention to detail that defines our work."
        :bold="[[10, 13]]"
      />
      <Button class="team__button" type="ghost" :href="telegram">
        Stay in the loop
      </Button>
    </div>
  </section>
</template>

<script setup lang="ts">
const members: TeamMember[] = [
  {
    title: 'Stefan',
    desc: 'Founder & Builder',
    socials: [
      { type: 'telegram', href: 'https://t.me/stefanpopov' },
      { type: 'github', href: 'https://github.com/stefashkaa' },
      { type: 'email', href: 'mailto:stefan@desourcelabs.com' },
    ],
    photo: '/img/team/1.png'
  },
  {
    title: 'Design team',
    desc: 'Interface & Brand',
    socials: [
      { type: 'telegram', href: 'https://t.me/desource_ux' },
    ],
    photo: '/img/team/2.png'
  },
  {
    title: 'Full-stack team',
    desc: 'Systems & Product',
    socials: [
      { type: 'telegram', href: 'https://t.me/desource_dev' },
    ],
    photo: '/img/team/3.png'
  },
  {
    title: 'Blockchain team',
    desc: 'Protocol & Contracts',
    socials: [
      { type: 'telegram', href: 'https://t.me/desource_web3' },
    ],
    photo: '/img/team/4.png'
  },
];

const telegram = socialMedia.telegram;
</script>

<style scoped>
.team {
  display: grid;
  grid-template-areas: 
    "members main-content"
    "members additional-content";
  grid-template-columns: 1fr 1fr;
  gap: 2px;
  align-items: center;
  padding: 10rem 6vw;
}
.team__members {
  grid-area: members;
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  align-items: self-start;
  justify-items: center;
}
.team__main-content,
.team__additional-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.team__main-content {
  grid-area: main-content;
}
.team__additional-content {
  grid-area: additional-content;
}
.team__members > *:nth-child(2n) {
  margin-top: 2rem;
}
.team__description {
  line-height: 1.5;
  color: var(--color-secondary);
}
.team__description > strong {
  color: var(--color-primary);
}
.team__button {
  width: 350px;
}
@media (max-width: 1024px) {
  .team {
    padding: 6rem 2rem;
  }
}
@media (min-width: 769px) and (min-height: 900px) {
  .team {
    align-content: center;
    row-gap: clamp(1.5rem, calc(var(--vh, 1vh) * 3), 3rem);
  }
}
@media (max-width: 768px) {
  .team {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 2rem 10vw;
  }
  .team__main-content {
    order: 1;
  }
  .team__members {
    order: 2;
  }
  .team__additional-content {
    order: 3;
  }
  .team__title {
    text-align: center;
  }
  .team__description {
    text-align: center;
  }
  .team__additional-content .team__description {
    text-wrap-style: balance;
  }
  .team__button {
    align-self: center;
  }
}
@media (max-width: 640px) {
  .team__button {
    width: 100%;
  }
}
@media (max-width: 320px) {
  .team {
    padding: 2rem 1.4rem;
  }
}
</style>
